// Priority badge — click to change task priority via popover

import { useState } from 'react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useTaskStore } from '@/stores/task-store'
import { PRIORITY_CONFIG } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { TaskPriority } from '@/lib/types'

interface PriorityBadgeProps {
  taskId: string
  priority: TaskPriority
  disabled?: boolean
}

const PRIORITIES: TaskPriority[] = [1, 2, 3, 4]

export function PriorityBadge({ taskId, priority, disabled }: PriorityBadgeProps) {
  const [open, setOpen] = useState(false)
  const { updateTask } = useTaskStore()
  const config = PRIORITY_CONFIG[priority]

  const handleSelect = async (p: TaskPriority) => {
    await updateTask(taskId, { priority: p })
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          disabled={disabled}
          onClick={(e) => e.stopPropagation()}
          className={cn(
            'flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium transition-colors shrink-0',
            config.bgColor,
            config.color,
            'hover:opacity-80'
          )}
          title={`Priority: ${config.label}`}
          aria-label={`Priority ${config.label}, click to change`}
        >
          <span className="leading-none">P{priority}</span>
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="w-36 p-1"
        align="start"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="px-2 py-1 text-[10px] uppercase tracking-widest text-muted-foreground">
          Priority
        </p>
        {PRIORITIES.map((p) => {
          const cfg = PRIORITY_CONFIG[p]
          return (
            <button
              key={p}
              onClick={() => handleSelect(p)}
              className={cn(
                'flex w-full items-center gap-2 rounded px-2 py-1.5 text-sm transition-colors',
                'hover:bg-accent hover:text-accent-foreground',
                priority === p && 'bg-accent text-accent-foreground font-medium'
              )}
            >
              <span className={cn('text-xs font-bold', cfg.color)}>P{p}</span>
              <span className="text-foreground">{cfg.label}</span>
            </button>
          )
        })}
      </PopoverContent>
    </Popover>
  )
}
