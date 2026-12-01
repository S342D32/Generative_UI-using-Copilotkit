import type { Thread } from '../../hooks/useThreadHistory'

interface SidebarProps {
  threads: Thread[]
  activeThreadId: string
  onNewChat: () => void
  onSelectThread: (id: string) => void
  onDeleteThread: (id: string) => void
}

export default function Sidebar({
  threads,
  activeThreadId,
  onNewChat,
  onSelectThread,
  onDeleteThread,
}: SidebarProps) {
  return (
    <aside className="w-64 h-screen bg-[#171717] text-white flex flex-col shrink-0 select-none">

      {/* Header */}
      <div className="flex items-center justify-between px-3 pt-3 pb-2">
        <span className="text-sm font-semibold text-white tracking-tight px-2">GenUI Agent</span>
        <button
          onClick={onNewChat}
          title="New chat"
          className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 5v14M5 12h14"/>
          </svg>
        </button>
      </div>

      {/* New Chat Button */}
      <div className="px-3 pb-2">
        <button
          onClick={onNewChat}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-300 hover:bg-white/10 hover:text-white transition-colors text-left"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
          New conversation
        </button>
      </div>

      <div className="px-3 pb-1">
        <p className="text-[11px] font-medium text-gray-500 uppercase tracking-wider px-2">Recent</p>
      </div>

      {/* Thread List */}
      <nav className="flex-1 overflow-y-auto px-3 pb-4 space-y-0.5">
        {threads.length === 0 && (
          <p className="text-gray-600 text-xs text-center mt-6 px-2">No conversations yet.<br/>Start a new chat.</p>
        )}
        {threads.map(thread => (
          <div
            key={thread.id}
            onClick={() => onSelectThread(thread.id)}
            className={`group flex items-center justify-between rounded-lg px-3 py-2 cursor-pointer transition-colors ${
              thread.id === activeThreadId
                ? 'bg-white/10 text-white'
                : 'text-gray-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <div className="min-w-0 flex-1">
              <p className="text-sm truncate leading-snug">{thread.title}</p>
              <p className="text-[11px] text-gray-600 mt-0.5">
                {new Date(thread.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </p>
            </div>
            <button
              onClick={e => { e.stopPropagation(); onDeleteThread(thread.id) }}
              className="opacity-0 group-hover:opacity-100 ml-2 p-1 rounded text-gray-600 hover:text-red-400 transition-all shrink-0"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 6 6 18M6 6l12 12"/>
              </svg>
            </button>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-3 py-3 border-t border-white/5">
        <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-white/5 cursor-pointer transition-colors">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-xs font-semibold text-white shrink-0">U</div>
          <span className="text-sm text-gray-400 truncate">User</span>
        </div>
      </div>
    </aside>
  )
}
