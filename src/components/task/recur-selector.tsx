// Recurrence selector — dropdown popover to set recurring pattern on a task
// Shows RefreshCw icon on task-item when isRecurring is true

import { useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useTaskStore } from '@/stores/task-store'
import { cn } from '@/lib/utils'

type RecurPattern = 'daily' | 'weekly' | 'monthly'

interface RecurSelectorProps {
  taskId: string
  isRecurring: boolean
  recurPattern: string | null
}

const PATTERNS: { value: RecurPattern; label: string }[] = [
  { value: 'daily',   label: 'Daily' },
  { value: 'weekly',  label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
]

export function RecurSelector({ taskId, isRecurring, recurPattern }: RecurSelectorProps) {
  const [open, setOpen] = useState(false)
  const { updateTask } = useTaskStore()

  const handleSelect = async (pattern: RecurPattern | null) => {
    await updateTask(taskId, {
      isRecurring: pattern !== null,
      recurPattern: pattern,
    })
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          onClick={(e) => e.stopPropagation()}
          className={cn(
            'flex items-center gap-1 rounded px-1.5 py-0.5 text-xs shrink-0 transition-colors',
            'border hover:bg-accent',
            isRecurring
              ? 'border-blue-400 text-blue-500'
              : 'border-dashed border-border text-muted-foreground opacity-0 group-hover:opacity-100'
          )}
          aria-label={isRecurring ? `Recurrence: ${recurPattern}` : 'Set recurrence'}
          title={isRecurring ? `Repeats ${recurPattern}` : 'Set recurrence'}
        >
          <RefreshCw className="h-3 w-3" />
          {isRecurring && recurPattern && (
            <span className="capitalize">{recurPattern}</span>
          )}
        </button>
      </PopoverTrigger>

      <PopoverContent
        className="w-44 p-1"
        align="start"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="px-2 py-1 text-[10px] uppercase tracking-widest text-muted-foreground">
          Recurrence
        </p>

        {/* No recurrence option */}
        <button
          onClick={() => handleSelect(null)}
          className={cn(
            'flex w-full items-center gap-2 rounded px-2 py-1.5 text-sm transition-colors',
            'hover:bg-accent hover:text-accent-foreground',
            !isRecurring && 'bg-accent text-accent-foreground font-medium'
          )}
        >
          <span className="text-muted-foreground">—</span>
          None
        </button>

        {PATTERNS.map(({ value, label }) => (
          <button
            key={value}
            onClick={() => handleSelect(value)}
            className={cn(
              'flex w-full items-center gap-2 rounded px-2 py-1.5 text-sm transition-colors',
              'hover:bg-accent hover:text-accent-foreground',
              isRecurring && recurPattern === value && 'bg-accent text-accent-foreground font-medium'
            )}
          >
            <RefreshCw className="h-3.5 w-3.5 text-blue-500" />
            {label}
          </button>
        ))}
      </PopoverContent>
    </Popover>
  )
}
