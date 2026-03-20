// Due date badge — shows formatted date, click opens calendar popover

import { useState } from 'react'
import { format, isToday, isTomorrow, isPast, addDays, startOfDay } from 'date-fns'
import { Calendar as CalendarIcon, X } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { Button } from '@/components/ui/button'
import { useTaskStore } from '@/stores/task-store'
import { cn } from '@/lib/utils'

interface DueDateBadgeProps {
  taskId: string
  dueDate: Date | null
  isDone?: boolean
}

function formatDueDate(date: Date): { text: string; overdue: boolean } {
  if (isToday(date)) return { text: 'Today', overdue: false }
  if (isTomorrow(date)) return { text: 'Tomorrow', overdue: false }
  if (isPast(date)) return { text: format(date, 'MMM d'), overdue: true }
  return { text: format(date, 'MMM d'), overdue: false }
}

export function DueDateBadge({ taskId, dueDate, isDone }: DueDateBadgeProps) {
  const [open, setOpen] = useState(false)
  const { updateTask } = useTaskStore()

  const parsed = dueDate ? new Date(dueDate) : null
  const label = parsed ? formatDueDate(parsed) : null

  const setDate = async (date: Date | undefined) => {
    await updateTask(taskId, { dueDate: date ?? null })
    setOpen(false)
  }

  const quickSet = async (date: Date) => {
    await updateTask(taskId, { dueDate: startOfDay(date) })
    setOpen(false)
  }

  const clearDate = async (e: React.MouseEvent) => {
    e.stopPropagation()
    await updateTask(taskId, { dueDate: null })
  }

  const isOverdue = label?.overdue && !isDone

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          onClick={(e) => e.stopPropagation()}
          className={cn(
            'flex items-center gap-1 rounded px-1.5 py-0.5 text-xs shrink-0 transition-colors',
            'border hover:bg-accent',
            label
              ? isOverdue
                ? 'border-destructive text-destructive'
                : 'border-border text-muted-foreground'
              : 'border-dashed border-border text-muted-foreground opacity-0 group-hover:opacity-100'
          )}
          aria-label={label ? `Due ${label.text}, click to change` : 'Set due date'}
        >
          <CalendarIcon className="h-3 w-3" />
          {label ? (
            <>
              <span>{label.text}</span>
              <span
                role="button"
                onClick={clearDate}
                className="hover:text-foreground ml-0.5"
                aria-label="Clear due date"
              >
                <X className="h-2.5 w-2.5" />
              </span>
            </>
          ) : (
            <span>Date</span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="w-auto p-0"
        align="start"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Quick buttons */}
        <div className="flex gap-1 p-2 border-b">
          {[
            { label: 'Today', date: startOfDay(new Date()) },
            { label: 'Tomorrow', date: startOfDay(addDays(new Date(), 1)) },
            { label: 'Next Week', date: startOfDay(addDays(new Date(), 7)) },
          ].map(({ label: l, date }) => (
            <Button
              key={l}
              variant="outline"
              size="sm"
              className="text-xs h-7"
              onClick={() => quickSet(date)}
            >
              {l}
            </Button>
          ))}
          {parsed && (
            <Button
              variant="ghost"
              size="sm"
              className="text-xs h-7 text-muted-foreground"
              onClick={() => setDate(undefined)}
            >
              Clear
            </Button>
          )}
        </div>
        <Calendar
          mode="single"
          selected={parsed ?? undefined}
          onSelect={setDate}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  )
}
