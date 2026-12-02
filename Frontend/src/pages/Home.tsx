import { useEffect, useRef, useState } from 'react'
import { useAgentActions } from '../components/agent/useAgentActions'
import AgentPanel from '../components/layout/AgentPanel'
import type { Thread } from '../hooks/useThreadHistory'

type Theme = 'dark' | 'light'

interface HomeProps {
  threads: Thread[]
  activeThreadId: string
  onNewChat: () => void
  onSubmitMessage: (message: string) => void
  onSelectThread: (id: string) => void
}

function getInitialTheme(): Theme {
  const savedTheme = window.localStorage.getItem('genui-theme')
  if (savedTheme === 'dark' || savedTheme === 'light') return savedTheme
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

export default function Home({ threads, activeThreadId, onNewChat, onSubmitMessage, onSelectThread }: HomeProps) {
  useAgentActions()
  const [theme, setTheme] = useState<Theme>(getInitialTheme)
  const [historyOpen, setHistoryOpen] = useState(false)
  const historyControlRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!historyOpen) return
    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !historyControlRef.current?.contains(event.target)) {
        setHistoryOpen(false)
      }
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setHistoryOpen(false)
    }
    document.addEventListener('pointerdown', closeOnOutsidePointer)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePointer)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [historyOpen])

  function toggleTheme() {
    const nextTheme = theme === 'dark' ? 'light' : 'dark'
    setTheme(nextTheme)
    window.localStorage.setItem('genui-theme', nextTheme)
  }

  return (
    <main className="chat-shell" data-theme={theme}>
      <header className="chat-header">
        <a className="brand" href="/" aria-label="GenUI Agent home">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M12 3a9 9 0 1 0 8.5 12" />
              <path d="M12 7v5l3 2" />
              <path d="M17 4h4v4" />
            </svg>
          </span>
          <span>GenUI</span>
          <span className="brand-divider" />
          <span className="brand-subtitle">AI workspace</span>
        </a>
        <div className="header-actions">
          <span className="connection-status"><span /> Agent ready</span>
          <div className="history-control" ref={historyControlRef}>
            <button
              className="theme-toggle"
              onClick={() => setHistoryOpen(open => !open)}
              aria-label="Chat history"
              aria-expanded={historyOpen}
              aria-controls="chat-history-menu"
              title="Chat history"
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M3 12a9 9 0 1 0 2.64-6.36L3 8" />
                <path d="M3 3v5h5m4-1v5l3 2" />
              </svg>
            </button>
            {historyOpen && (
              <div className="history-menu" id="chat-history-menu" role="dialog" aria-label="Chat history">
                <div className="history-menu-heading">
                  <div>
                    <p className="history-title">Your conversations</p>
                    <p className="history-caption">Switch between saved conversations</p>
                  </div>
                  <span className="history-count">{threads.length}</span>
                </div>
                <div className="history-list">
                  {threads.length === 0 && (
                    <p className="history-empty">Your conversations will appear here after you send a message.</p>
                  )}
                  {threads.map(thread => (
                    <button
                      className={`history-item${thread.id === activeThreadId ? ' is-active' : ''}`}
                      key={thread.id}
                      onClick={() => {
                        setHistoryOpen(false)
                        onSelectThread(thread.id)
                      }}
                      aria-current={thread.id === activeThreadId ? 'page' : undefined}
                    >
                      <span className="history-item-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l-2 2v-9.5A7.5 7.5 0 0 1 10.5 4H12" /><path d="M16 3v6m-3-3h6" /></svg>
                      </span>
                      <span className="history-item-copy">
                        <span className="history-item-name">{thread.title}</span>
                        <span className="history-item-date">
                          {new Date(thread.createdAt).toLocaleString(undefined, {
                            month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
                          })}
                        </span>
                      </span>
                      {thread.id === activeThreadId && <span className="history-active-dot" aria-label="Current conversation" />}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          <button className="theme-toggle" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
            {theme === 'dark' ? (
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" /></svg>
            )}
          </button>
          <button className="new-chat-button" onClick={onNewChat}>
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
            <span>New chat</span>
          </button>
        </div>
      </header>
      <section className="chat-workspace" aria-label="Chat with GenUI agent">
        <AgentPanel
          onSubmitMessage={onSubmitMessage}
          threadId={activeThreadId}
          shouldLoadHistory={threads.some(thread => thread.id === activeThreadId)}
        />
      </section>
    </main>
  )
}
