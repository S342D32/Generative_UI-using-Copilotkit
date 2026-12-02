import { useState, useCallback, useEffect } from 'react'

export interface Thread {
  id: string
  title: string
  createdAt: string
}

const STORAGE_KEY = 'copilotkit_threads'
const ACTIVE_THREAD_STORAGE_KEY = 'copilotkit_active_thread'

function loadThreads(): Thread[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
  } catch {
    return []
  }
}

function saveThreads(threads: Thread[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(threads))
  } catch {
    // Keep the current session usable when browser storage is unavailable.
  }
}

function saveActiveThread(id: string) {
  try {
    localStorage.setItem(ACTIVE_THREAD_STORAGE_KEY, id)
  } catch {
    // The active thread still works for the current session without storage.
  }
}

function clearActiveThread() {
  try {
    localStorage.removeItem(ACTIVE_THREAD_STORAGE_KEY)
  } catch {
    // The active thread still works for the current session without storage.
  }
}

function loadInitialHistory() {
  const threads = loadThreads()
  if (threads.length > 0) {
    let savedActiveThreadId: string | null = null
    try {
      savedActiveThreadId = localStorage.getItem(ACTIVE_THREAD_STORAGE_KEY)
    } catch {
      // Fall back to the most recent thread when browser storage is unavailable.
    }
    const activeThreadId = threads.some(thread => thread.id === savedActiveThreadId)
      ? savedActiveThreadId!
      : threads[0].id
    return { threads, activeThreadId }
  }

  return { threads: [], activeThreadId: crypto.randomUUID() }
}

export function useThreadHistory() {
  const [history, setHistory] = useState(loadInitialHistory)
  const { threads, activeThreadId } = history

  useEffect(() => {
    saveThreads(threads)
  }, [threads])

  useEffect(() => {
    if (threads.some(thread => thread.id === activeThreadId)) {
      saveActiveThread(activeThreadId)
    } else {
      clearActiveThread()
    }
  }, [threads, activeThreadId])

  // Browser storage keeps display titles, while PostgreSQL is the source of
  // truth for which conversations still have a checkpoint to reopen.
  useEffect(() => {
    let cancelled = false
    const backendUrl = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000').replace(/\/$/, '')

    fetch(`${backendUrl}/threads`)
      .then(response => {
        if (!response.ok) throw new Error(`Thread lookup failed (${response.status})`)
        return response.json() as Promise<{ threadIds?: unknown[] }>
      })
      .then(({ threadIds }) => {
        if (cancelled || !Array.isArray(threadIds)) return
        const checkpointIds = new Set(threadIds.filter((id): id is string => typeof id === 'string'))
        setHistory(previous => {
          const savedThreads = previous.threads.filter(thread => checkpointIds.has(thread.id))
          const currentIsSaved = previous.threads.some(thread => thread.id === previous.activeThreadId)
          const activeThreadId = currentIsSaved && !checkpointIds.has(previous.activeThreadId)
            ? savedThreads[0]?.id ?? crypto.randomUUID()
            : previous.activeThreadId
          return { threads: savedThreads, activeThreadId }
        })
      })
      .catch(() => {
        // Keep locally cached history visible if the backend is temporarily offline.
      })

    return () => { cancelled = true }
  }, [])

  const createThread = useCallback(() => {
    // Keep the new thread as a draft until its first message is submitted.
    setHistory(previous => ({ ...previous, activeThreadId: crypto.randomUUID() }))
  }, [])

  const saveActiveConversation = useCallback((firstMessage: string) => {
    const title = firstMessage.trim().replace(/\s+/g, ' ').slice(0, 56)
    if (!title) return

    setHistory(previous => {
      if (previous.threads.some(thread => thread.id === previous.activeThreadId)) {
        return previous
      }

      const newThread: Thread = {
        id: previous.activeThreadId,
        title,
        createdAt: new Date().toISOString(),
      }
      return { ...previous, threads: [newThread, ...previous.threads] }
    })
  }, [])

  const selectThread = useCallback((id: string) => {
    setHistory(previous => previous.threads.some(thread => thread.id === id)
      ? { ...previous, activeThreadId: id }
      : previous)
  }, [])

  const deleteThread = useCallback((id: string) => {
    setHistory(previous => {
      const remaining = previous.threads.filter(thread => thread.id !== id)
      const updatedThreads = remaining
      const activeThreadId = previous.activeThreadId === id
        ? updatedThreads[0]?.id ?? crypto.randomUUID()
        : previous.activeThreadId
      return { threads: updatedThreads, activeThreadId }
    })
  }, [])

  return { threads, activeThreadId, createThread, saveActiveConversation, selectThread, deleteThread }
}
