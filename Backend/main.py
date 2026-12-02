import os
from contextlib import asynccontextmanager
from urllib.parse import urlsplit

from ag_ui_langgraph import add_langgraph_fastapi_endpoint
from agent.tools import get_sales_chart, get_weather
from copilotkit import CopilotKitMiddleware, LangGraphAGUIAgent
from deepagents import create_deep_agent
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from langchain_openai import ChatOpenAI
from langgraph.checkpoint.postgres.aio import AsyncPostgresSaver
from psycopg.conninfo import make_conninfo

load_dotenv()

# Use ChatOpenAI directly with OpenAI-compatible base_url
# This avoids deepagents trying to resolve "DeepSeek" as a provider
llm = ChatOpenAI(
    model=os.getenv("LLM_MODEL", "DeepSeek-V4-Flash"),
    api_key=os.getenv("OPENAI_API_KEY"),
    base_url=os.getenv("OPENAI_BASE_URL"),
)


def get_database_conninfo() -> str:
    postgres_settings = {
        "host": os.getenv("POSTGRES_HOST"),
        "port": os.getenv("POSTGRES_PORT"),
        "dbname": os.getenv("POSTGRES_DB"),
        "user": os.getenv("POSTGRES_USER"),
        "password": os.getenv("POSTGRES_PASSWORD"),
    }
    if all(postgres_settings.values()):
        # make_conninfo quotes special characters, including @ in passwords.
        return make_conninfo(**postgres_settings)

    database_url = os.getenv("DATABASE_URL")
    if not database_url:
        raise RuntimeError(
            "Set DATABASE_URL or all POSTGRES_HOST, POSTGRES_PORT, POSTGRES_DB, "
            "POSTGRES_USER, and POSTGRES_PASSWORD values."
        )
    if urlsplit(database_url).netloc.count("@") > 1:
        raise RuntimeError(
            "DATABASE_URL contains an unescaped @ in its credentials. "
            "Encode it as %40 or configure the POSTGRES_* variables."
        )
    if database_url.startswith("postgres://"):
        return "postgresql://" + database_url.removeprefix("postgres://")
    return database_url


@asynccontextmanager
async def lifespan(app: FastAPI):
    database_conninfo = get_database_conninfo()

    async with AsyncPostgresSaver.from_conn_string(database_conninfo) as checkpointer:
        await checkpointer.setup()
        agent = create_deep_agent(
            model=llm,
            tools=[get_weather, get_sales_chart],
            middleware=[CopilotKitMiddleware()],
            system_prompt=(
                "You are a helpful assistant. "
                "Use get_weather for weather questions. "
                "Use get_sales_chart when the user asks for a sales graph or chart."
            ),
            checkpointer=checkpointer,
        )

        add_langgraph_fastapi_endpoint(
            app=app,
            agent=LangGraphAGUIAgent(
                name="sample_agent",
                description="GenUI assistant with weather tools.",
                graph=agent,
            ),
            path="/",
        )

        @app.get("/threads")
        async def list_checkpoint_threads():
            thread_ids: set[str] = set()
            async for checkpoint in checkpointer.alist(None, limit=10000):
                configurable = (checkpoint.config or {}).get("configurable", {})
                thread_id = configurable.get("thread_id")
                if thread_id:
                    thread_ids.add(str(thread_id))
            return {"threadIds": sorted(thread_ids)}

        @app.get("/threads/{thread_id}/messages")
        async def get_thread_messages(thread_id: str):
            state = await agent.aget_state({"configurable": {"thread_id": thread_id}})
            messages = []
            for index, message in enumerate((state.values or {}).get("messages", [])):
                role = {"human": "user", "ai": "assistant"}.get(
                    getattr(message, "type", "")
                )
                if not role:
                    continue

                content = getattr(message, "content", "")
                if isinstance(content, list):
                    content = "\n".join(
                        part["text"]
                        for part in content
                        if isinstance(part, dict) and isinstance(part.get("text"), str)
                    )
                elif not isinstance(content, str):
                    content = str(content)
                if not content.strip():
                    continue

                messages.append(
                    {
                        "id": str(
                            getattr(message, "id", None) or f"{thread_id}-{index}"
                        ),
                        "role": role,
                        "content": content,
                    }
                )
            return {"messages": messages}

        yield


app = FastAPI(lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://generative-ui-using-copilotkit.onrender.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
