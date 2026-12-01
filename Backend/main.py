from agent.tools import get_weather
from copilotkit import CopilotKitMiddleware
from deepagents import create_deep_agent
from dotenv import load_dotenv

load_dotenv()

agent = create_deep_agent(
    model="DeepSeek-V4-Flash",  # uses OPENAI_API_KEY + OPENAI_BASE_URL from .env
    tools=[get_weather],
    middleware=[CopilotKitMiddleware()],
    system_prompt="You are a helpful assistant. When asked about weather, use the get_weather tool.",
)
