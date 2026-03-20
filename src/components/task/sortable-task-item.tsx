// Wraps TaskItem with @dnd-kit/sortable for drag-and-drop reordering

import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical } from 'lucide-react'
import { TaskItem } from './task-item'
import type { Task } from '@/lib/types'

interface SortableTaskItemProps {
  task: Task
  isSelected: boolean
  onSelect: () => void
}

export function SortableTaskItem({ task, isSelected, onSelect }: SortableTaskItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id })

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    position: 'relative',
  }

  return (
    <div ref={setNodeRef} style={style} className="group/sortable flex items-center">
      {/* Drag handle — only visible on hover, only for non-done tasks */}
      <button
        {...attributes}
        {...listeners}
        className="
          opacity-0 group-hover/sortable:opacity-100
          transition-opacity shrink-0 cursor-grab active:cursor-grabbing
          p-1 text-muted-foreground hover:text-foreground
          touch-none
        "
        aria-label="Drag to reorder"
        tabIndex={-1}
      >
        <GripVertical className="h-3.5 w-3.5" />
      </button>

      <div className="flex-1 min-w-0">
        <TaskItem task={task} isSelected={isSelected} onSelect={onSelect} />
      </div>
    </div>
  )
}
