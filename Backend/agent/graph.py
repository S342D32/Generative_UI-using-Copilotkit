# agent/graph.py - LangGraph agent definition
# TODO: Import langgraph StateGraph, END
# TODO: Import langchain_openai ChatOpenAI
# TODO: Import tools from agent/tools.py
# TODO: Define AgentState (TypedDict) with messages field
# TODO: Define llm_node() - calls LLM with bound tools
# TODO: Define tool_node() - executes tool calls
# TODO: Define should_continue() - router: go to tools or END
# TODO: Build graph:
#        - Add llm_node and tool_node as nodes
#        - Set entry point to llm_node
#        - Add conditional edge from llm_node using should_continue
#        - Add edge from tool_node back to llm_node
# TODO: Compile and export graph
