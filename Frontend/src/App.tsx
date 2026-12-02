import { CopilotKit } from '@copilotkit/react-core'
import { HttpAgent } from '@ag-ui/client'
import { useMemo } from 'react'
import { useThreadHistory } from './hooks/useThreadHistory'
import Home from './pages/Home'

const BACKEND_URL = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000').replace(/\/$/, '')

export default function App() {
  const { threads, activeThreadId, createThread, saveActiveConversation, selectThread } = useThreadHistory()
  const sampleAgent = useMemo(() => new HttpAgent({ url: BACKEND_URL }), [activeThreadId])

  return (
    <CopilotKit
      key={activeThreadId}
      agent="sample_agent"
      agents__unsafe_dev_only={{ sample_agent: sampleAgent }}
      threadId={activeThreadId}
    >
      <Home
        threads={threads}
        activeThreadId={activeThreadId}
        onNewChat={createThread}
        onSubmitMessage={saveActiveConversation}
        onSelectThread={selectThread}
      />
    </CopilotKit>
  )
}
