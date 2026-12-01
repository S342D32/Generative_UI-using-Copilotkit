import asyncio
from langgraph_sdk import get_client

async def test_agent_stream():
    client = get_client(url="http://localhost:8000")

    # Test 1: simple conversation
    print("=== Test 1: Simple Conversation ===")
    async for chunk in client.runs.stream(
        None,
        "sample_agent",
        input={"messages": [{"role": "user", "content": "Hello! Who are you?"}]},
        stream_mode="messages",
    ):
        print(f"Event: {chunk.event} | Data: {chunk.data}")

    # Test 2: trigger the weather tool
    print("\n=== Test 2: Weather Tool Call ===")
    async for chunk in client.runs.stream(
        None,
        "sample_agent",
        input={"messages": [{"role": "user", "content": "What is the weather in London?"}]},
        stream_mode="messages",
    ):
        print(f"Event: {chunk.event} | Data: {chunk.data}")

if __name__ == "__main__":
    asyncio.run(test_agent_stream())
