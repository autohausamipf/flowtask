// Fixed bottom-center toast shown after task deletion — auto-dismisses after 5s

import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTaskStore } from '@/stores/task-store'

export function UndoToast() {
  const { lastDeletedTask, undoDelete } = useTaskStore()

  // Auto-dismiss after 5 seconds by clearing lastDeletedTask
  useEffect(() => {
    if (!lastDeletedTask) return
    const timer = setTimeout(() => {
      // Definitively remove — task is already deleted from Dexie, just clear UI state
      useTaskStore.setState({ lastDeletedTask: null })
    }, 5000)
    return () => clearTimeout(timer)
  }, [lastDeletedTask])

  return (
    <AnimatePresence>
      {lastDeletedTask && (
        <motion.div
          key={lastDeletedTask.id}
          initial={{ opacity: 0, y: 24, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className="
            fixed bottom-6 left-1/2 -translate-x-1/2
            flex items-center gap-3
            bg-foreground text-background
            px-4 py-2.5 rounded-full shadow-lg
            text-sm font-medium
            z-50 select-none
          "
        >
          <span className="opacity-80">Task deleted</span>
          <span className="opacity-30">·</span>
          <button
            onClick={undoDelete}
            className="font-semibold underline underline-offset-2 hover:opacity-70 transition-opacity"
          >
            Undo
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
