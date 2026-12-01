import { CopilotKit } from '@copilotkit/react-core'
import { HttpAgent } from '@ag-ui/client'
import { useThreadHistory } from './hooks/useThreadHistory'
import Home from './pages/Home'

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL.replace(/\/$/, '')
const sampleAgent = new HttpAgent({ url: BACKEND_URL })

export default function App() {
  const { threads, activeThreadId, createThread, saveActiveConversation, selectThread } = useThreadHistory()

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
