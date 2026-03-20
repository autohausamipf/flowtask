// Draggable Kanban task card — uses @dnd-kit/core useDraggable

import { useDraggable } from '@dnd-kit/core'
import { motion } from 'framer-motion'
import { format } from 'date-fns'
import { CalendarIcon, RefreshCw } from 'lucide-react'
import { useTaskStore } from '@/stores/task-store'
import { PRIORITY_CONFIG } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { Task } from '@/lib/types'

interface KanbanTaskCardProps {
  task: Task
  isSelected: boolean
}

export function KanbanTaskCard({ task, isSelected }: KanbanTaskCardProps) {
  const { setSelectedTaskId } = useTaskStore()
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
  })

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined

  const priorityConfig = PRIORITY_CONFIG[task.priority]
  const dueDate = task.dueDate ? new Date(task.dueDate) : null

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      whileHover={{ y: -2, boxShadow: '0 4px 12px rgba(0,0,0,0.12)' }}
      transition={{ duration: 0.15 }}
      onClick={() => setSelectedTaskId(isSelected ? null : task.id)}
      className={cn(
        'bg-card border rounded-lg p-3 cursor-grab active:cursor-grabbing select-none',
        'shadow-sm transition-colors',
        isSelected && 'ring-2 ring-primary',
        isDragging && 'opacity-40'
      )}
    >
      {/* Priority dot + title */}
      <div className="flex items-start gap-2 mb-2">
        <span
          className={cn('mt-1 h-2 w-2 rounded-full shrink-0', priorityConfig.bgColor)}
          style={{ filter: 'saturate(2)' }}
          title={`Priority: ${priorityConfig.label}`}
        />
        <p className={cn('text-sm font-medium leading-snug', task.status === 'done' && 'line-through text-muted-foreground')}>
          {task.title}
        </p>
      </div>

      {/* Footer: due date + tags + recurring icon */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {dueDate && (
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <CalendarIcon className="h-3 w-3" />
            {format(dueDate, 'MMM d')}
          </span>
        )}

        {task.isRecurring && (
          <RefreshCw className="h-3 w-3 text-muted-foreground" title="Recurring" />
        )}

        {task.tags.slice(0, 2).map((tag) => (
          <span
            key={tag}
            className="rounded px-1.5 py-0.5 text-[10px] font-medium bg-accent text-accent-foreground"
          >
            {tag}
          </span>
        ))}
        {task.tags.length > 2 && (
          <span className="text-[10px] text-muted-foreground">+{task.tags.length - 2}</span>
        )}
      </div>
    </motion.div>
  )
}
