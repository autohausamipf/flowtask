// Single task row — inline editing, priority badge, due date badge, tag badges, recur selector

import { useState, useRef, useEffect, type KeyboardEvent } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Trash2 } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { PriorityBadge } from './priority-badge'
import { DueDateBadge } from './due-date-badge'
import { TagBadges } from './tag-badges'
import { RecurSelector } from './recur-selector'
import { useTaskStore } from '@/stores/task-store'
import { useUIStore } from '@/stores/ui-store'
import { cn } from '@/lib/utils'
import type { Task } from '@/lib/types'

interface TaskItemProps {
  task: Task
  isSelected?: boolean
  onSelect?: () => void
}

export function TaskItem({ task, isSelected, onSelect }: TaskItemProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(task.title)
  const [justCompleted, setJustCompleted] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const { updateTask, deleteTask, toggleComplete } = useTaskStore()
  const { editingTaskId, setEditingTaskId } = useUIStore()
  const isDone = task.status === 'done'

  const handleToggleComplete = async () => {
    if (!isDone) {
      // Trigger completion animation before toggling
      setJustCompleted(true)
      setTimeout(() => setJustCompleted(false), 600)
    }
    await toggleComplete(task.id)
  }

  // Enter edit mode when keyboard shortcut sets editingTaskId to this task
  useEffect(() => {
    if (editingTaskId === task.id && !isDone) {
      setIsEditing(true)
      setEditingTaskId(null)
    }
  }, [editingTaskId, task.id, isDone, setEditingTaskId])

  // Sync edit value when task title changes externally
  useEffect(() => {
    if (!isEditing) setEditValue(task.title)
  }, [task.title, isEditing])

  // Focus input when entering edit mode
  useEffect(() => {
    if (isEditing) inputRef.current?.focus()
  }, [isEditing])

  const commitEdit = async () => {
    const trimmed = editValue.trim()
    if (trimmed && trimmed !== task.title) {
      await updateTask(task.id, { title: trimmed })
    } else {
      setEditValue(task.title) // revert on empty
    }
    setIsEditing(false)
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') commitEdit()
    if (e.key === 'Escape') {
      setEditValue(task.title)
      setIsEditing(false)
    }
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.15 }}
      className={cn(
        'group flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors',
        'hover:bg-accent/50',
        isSelected && 'bg-accent',
        isDone && 'opacity-50'
      )}
      onClick={onSelect}
      onDoubleClick={() => !isDone && setIsEditing(true)}
    >
      {/* Completion checkbox with animation */}
      <motion.div
        animate={justCompleted ? { scale: [1, 1.3, 1] } : { scale: 1 }}
        transition={{ duration: 0.35, ease: 'easeInOut' }}
        className={cn(
          'shrink-0 rounded-sm transition-colors duration-200',
          justCompleted && 'ring-2 ring-emerald-400 ring-offset-1'
        )}
      >
        <Checkbox
          checked={isDone}
          onCheckedChange={handleToggleComplete}
          onClick={(e) => e.stopPropagation()}
          aria-label={`Mark "${task.title}" as ${isDone ? 'incomplete' : 'complete'}`}
        />
      </motion.div>

      {/* Priority badge */}
      <PriorityBadge taskId={task.id} priority={task.priority} disabled={isDone} />

      {/* Title — inline editable on double-click */}
      <div className="flex-1 min-w-0">
        {isEditing ? (
          <input
            ref={inputRef}
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={commitEdit}
            onClick={(e) => e.stopPropagation()}
            className="w-full bg-transparent text-sm outline-none border-b border-primary"
          />
        ) : (
          <motion.span
            animate={
              justCompleted
                ? { color: ['inherit', '#10b981', 'inherit'] }
                : {}
            }
            transition={{ duration: 0.4 }}
            className={cn(
              'text-sm block truncate',
              isDone && 'line-through text-muted-foreground'
            )}
          >
            {task.title}
          </motion.span>
        )}
      </div>

      {/* Tag badges — show on hover */}
      <AnimatePresence>
        {task.tags.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="hidden group-hover:flex"
          >
            <TagBadges taskId={task.id} tags={task.tags} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Always show tag add button on hover when no tags */}
      {task.tags.length === 0 && (
        <div className="hidden group-hover:flex">
          <TagBadges taskId={task.id} tags={[]} />
        </div>
      )}

      {/* Due date badge */}
      <DueDateBadge taskId={task.id} dueDate={task.dueDate} isDone={isDone} />

      {/* Recurrence selector */}
      {!isDone && (
        <RecurSelector
          taskId={task.id}
          isRecurring={task.isRecurring}
          recurPattern={task.recurPattern}
        />
      )}

      {/* Delete button — visible on hover */}
      <Button
        size="icon"
        variant="ghost"
        className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
        onClick={(e) => {
          e.stopPropagation()
          deleteTask(task.id)
        }}
        aria-label="Delete task"
      >
        <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
      </Button>
    </motion.div>
  )
}
