import { CopilotChat } from '@copilotkit/react-ui'

import { useEffect } from 'react'
import { useCopilotChatInternal } from '@copilotkit/react-core'

interface AgentPanelProps {
  onSubmitMessage: (message: string) => void
  threadId: string
  shouldLoadHistory: boolean
}

export default function AgentPanel({ onSubmitMessage, threadId, shouldLoadHistory }: AgentPanelProps) {
  const { setMessages } = useCopilotChatInternal()

  useEffect(() => {
    let cancelled = false
    setMessages([])
    if (!shouldLoadHistory) return () => { cancelled = true }

    const backendUrl = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000').replace(/\/$/, '')
    fetch(`${backendUrl}/threads/${encodeURIComponent(threadId)}/messages`)
      .then(response => {
        if (!response.ok) throw new Error(`Conversation lookup failed (${response.status})`)
        return response.json() as Promise<{ messages?: Parameters<typeof setMessages>[0] }>
      })
      .then(({ messages }) => {
        if (!cancelled && Array.isArray(messages)) setMessages(messages)
      })
      .catch(error => {
        if (!cancelled) console.error('Could not load conversation history', error)
      })

    return () => { cancelled = true }
  }, [threadId, shouldLoadHistory, setMessages])

  return (
    <div className="agent-chat">
      <CopilotChat
        instructions="You are a helpful AI assistant. Use get_weather for weather questions and get_sales_chart for sales graph or chart questions. Be concise and clear."
        labels={{
          title: 'GenUI Agent',
          placeholder: 'Ask about weather or sales graphs…',
          stopGenerating: 'Stop',
          regenerateResponse: 'Try again',
        }}
        onSubmitMessage={onSubmitMessage}
        className="agent-chat-ui"
      />
    </div>
  )
}
