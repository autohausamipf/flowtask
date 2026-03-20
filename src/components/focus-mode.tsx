// Full-screen focus mode overlay — shows selected (or first active) task
// Triggered by focusMode === true in ui-store; press Escape or F to exit

import { motion, AnimatePresence } from 'framer-motion'
import { X, RefreshCw } from 'lucide-react'
import { format } from 'date-fns'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { useUIStore } from '@/stores/ui-store'
import { useTaskStore } from '@/stores/task-store'
import { useTask } from '@/hooks/use-tasks'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/db/schema'
import { PRIORITY_CONFIG } from '@/lib/constants'
import { cn } from '@/lib/utils'

function useFocusTask() {
  const { selectedTaskId } = useTaskStore()
  const selectedTask = useTask(selectedTaskId)

  // Fallback: first non-done task
  const firstActive = useLiveQuery(
    () => db.tasks.filter((t) => t.status !== 'done').first(),
    []
  )

  return selectedTask ?? firstActive ?? null
}

export function FocusMode() {
  const { focusMode, setFocusMode } = useUIStore()
  const { toggleComplete } = useTaskStore()
  const task = useFocusTask()

  const dueDate = task?.dueDate ? new Date(task.dueDate) : null
  const priorityConfig = task ? PRIORITY_CONFIG[task.priority] : null
  const isDone = task?.status === 'done'

  return (
    <AnimatePresence>
      {focusMode && (
        <motion.div
          key="focus-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
          onClick={() => setFocusMode(false)}
        >
          {/* Glassmorphism card */}
          <motion.div
            key="focus-card"
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className={cn(
              'relative w-full max-w-lg mx-4 rounded-2xl p-8',
              'bg-white/10 border border-white/20 backdrop-blur-xl',
              'shadow-2xl text-white'
            )}
          >
            {/* Close button */}
            <Button
              size="icon"
              variant="ghost"
              className="absolute top-4 right-4 text-white/70 hover:text-white hover:bg-white/10"
              onClick={() => setFocusMode(false)}
              aria-label="Exit focus mode"
            >
              <X className="h-4 w-4" />
            </Button>

            {task ? (
              <>
                {/* Priority label */}
                {priorityConfig && (
                  <span className={cn('text-xs font-semibold uppercase tracking-widest', priorityConfig.color)}>
                    {priorityConfig.label}
                  </span>
                )}

                {/* Title + checkbox */}
                <div className="flex items-start gap-4 mt-3 mb-6">
                  <Checkbox
                    checked={isDone}
                    onCheckedChange={() => toggleComplete(task.id)}
                    className="mt-1.5 border-white/50 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500 shrink-0"
                    aria-label={`Mark "${task.title}" as ${isDone ? 'incomplete' : 'complete'}`}
                  />
                  <h1
                    className={cn(
                      'text-2xl font-bold leading-snug',
                      isDone && 'line-through opacity-60'
                    )}
                  >
                    {task.title}
                  </h1>
                </div>

                {/* Description */}
                {task.description && (
                  <p className="text-base text-white/80 mb-6 leading-relaxed">
                    {task.description}
                  </p>
                )}

                {/* Meta row */}
                <div className="flex items-center gap-4 text-sm text-white/60">
                  {dueDate && (
                    <span>Due {format(dueDate, 'MMM d, yyyy')}</span>
                  )}
                  {task.isRecurring && task.recurPattern && (
                    <span className="flex items-center gap-1">
                      <RefreshCw className="h-3.5 w-3.5" />
                      {task.recurPattern}
                    </span>
                  )}
                  {task.tags.length > 0 && (
                    <span className="flex gap-1">
                      {task.tags.map((tag) => (
                        <span key={tag} className="bg-white/15 rounded px-1.5 py-0.5 text-xs">
                          {tag}
                        </span>
                      ))}
                    </span>
                  )}
                </div>
              </>
            ) : (
              <div className="text-center py-8 text-white/60">
                <p className="text-lg">No active tasks.</p>
                <p className="text-sm mt-1">Press Escape to close.</p>
              </div>
            )}

            {/* Hint */}
            <p className="mt-8 text-xs text-white/40 text-center">
              Press <kbd className="bg-white/10 rounded px-1 py-0.5">Esc</kbd> or{' '}
              <kbd className="bg-white/10 rounded px-1 py-0.5">F</kbd> to exit focus mode
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
