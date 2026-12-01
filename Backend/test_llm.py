import os
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI

load_dotenv()

llm = ChatOpenAI(
    model=os.getenv("LLM_MODEL", "DeepSeek-V4-Flash"),
    api_key=os.getenv("OPENAI_API_KEY"),
    base_url=os.getenv("OPENAI_BASE_URL"),
)

# Test 1: simple response
print("=== Test 1: Simple Response ===")
response = llm.invoke("Say hello in one sentence.")
print(response.content)

# Test 2: streaming
print("\n=== Test 2: Streaming ===")
for chunk in llm.stream("Count from 1 to 5 slowly."):
    print(chunk.content, end="", flush=True)
print()

# Test 3: tool binding
print("\n=== Test 3: Tool Binding ===")
from langchain_core.tools import tool

@tool
def get_weather(location: str) -> str:
    """Get weather for a location."""
    return f"Sunny in {location}, 22C"

llm_with_tools = llm.bind_tools([get_weather])
response = llm_with_tools.invoke("What is the weather in London?")
print("Tool calls:", response.tool_calls)
