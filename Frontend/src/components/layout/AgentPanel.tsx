import { CopilotChat } from '@copilotkit/react-ui'

interface AgentPanelProps {
  onSubmitMessage: (message: string) => void
}

export default function AgentPanel({ onSubmitMessage }: AgentPanelProps) {
  return (
    <div className="agent-chat">
      <CopilotChat
        instructions="You are a helpful AI assistant. Use available tools to answer questions. Be concise and clear."
        labels={{
          title: 'GenUI Agent',
          placeholder: 'Message GenUI…',
          stopGenerating: 'Stop',
          regenerateResponse: 'Try again',
        }}
        onSubmitMessage={onSubmitMessage}
        className="agent-chat-ui"
      />
    </div>
  )
}
