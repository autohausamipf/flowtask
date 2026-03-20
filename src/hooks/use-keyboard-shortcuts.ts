// Global keyboard shortcut handler — mounted once in AppShell

import { useEffect } from 'react'
import { useTaskStore } from '@/stores/task-store'
import { useUIStore } from '@/stores/ui-store'
import { useTaskInputFocus } from './use-task-input-focus'

/** Returns true if focus is inside an editable element */
function isEditingText(): boolean {
  const el = document.activeElement
  if (!el) return false
  const tag = el.tagName
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    (el as HTMLElement).isContentEditable
  )
}

interface UseKeyboardShortcutsOptions {
  tasks: { id: string; status: string }[]
}

export function useKeyboardShortcuts({ tasks }: UseKeyboardShortcutsOptions) {
  const { selectedTaskId, setSelectedTaskId, toggleComplete, deleteTask } = useTaskStore()
  const { setCommandPaletteOpen, setEditingTaskId, focusMode, setFocusMode } = useUIStore()
  const { focusInput } = useTaskInputFocus()

  useEffect(() => {
    const activeTasks = tasks.filter((t) => t.status !== 'done')

    const handler = (e: KeyboardEvent) => {
      const isMeta = e.metaKey || e.ctrlKey

      // Cmd+K / Ctrl+K — open command palette (always intercept)
      if (isMeta && e.key === 'k') {
        e.preventDefault()
        setCommandPaletteOpen(true)
        return
      }

      // Skip single-key shortcuts when user is typing in an input
      if (isEditingText()) return

      switch (e.key) {
        case 'f':
          e.preventDefault()
          setFocusMode(!focusMode)
          break

        case 'n':
          e.preventDefault()
          focusInput()
          break

        case 'j':
        case 'ArrowDown': {
          e.preventDefault()
          if (activeTasks.length === 0) break
          const idx = activeTasks.findIndex((t) => t.id === selectedTaskId)
          const next = activeTasks[idx + 1] ?? activeTasks[0]
          setSelectedTaskId(next.id)
          break
        }

        case 'k':
        case 'ArrowUp': {
          e.preventDefault()
          if (activeTasks.length === 0) break
          const idx = activeTasks.findIndex((t) => t.id === selectedTaskId)
          const prev =
            idx <= 0
              ? activeTasks[activeTasks.length - 1]
              : activeTasks[idx - 1]
          setSelectedTaskId(prev.id)
          break
        }

        case ' ':
          if (selectedTaskId) {
            e.preventDefault()
            toggleComplete(selectedTaskId)
          }
          break

        case 'Backspace':
        case 'Delete':
          if (selectedTaskId) {
            e.preventDefault()
            deleteTask(selectedTaskId)
            setSelectedTaskId(null)
          }
          break

        case 'Escape':
          if (focusMode) {
            setFocusMode(false)
          } else {
            setSelectedTaskId(null)
            setEditingTaskId(null)
          }
          break

        case 'e':
        case 'Enter':
          if (selectedTaskId) {
            e.preventDefault()
            setEditingTaskId(selectedTaskId)
          }
          break
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [
    tasks,
    selectedTaskId,
    setSelectedTaskId,
    toggleComplete,
    deleteTask,
    setCommandPaletteOpen,
    setEditingTaskId,
    focusInput,
    focusMode,
    setFocusMode,
  ])
}
