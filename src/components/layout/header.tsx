// Header filter bar — status, priority, tag filter, sort, clear

import { X, ArrowUpDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useTaskStore } from '@/stores/task-store'
import { PRIORITY_CONFIG, STATUS_CONFIG } from '@/lib/constants'
import type { SortField } from '@/hooks/use-tasks'
import type { TaskPriority, TaskStatus } from '@/lib/types'

interface HeaderProps {
  title: string
  sortBy: SortField
  onSortChange: (sort: SortField) => void
}

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: 'todo', label: STATUS_CONFIG.todo.label },
  { value: 'in_progress', label: STATUS_CONFIG.in_progress.label },
  { value: 'done', label: STATUS_CONFIG.done.label },
]

const PRIORITY_OPTIONS: { value: TaskPriority; label: string }[] = [
  { value: 1, label: `P1 · ${PRIORITY_CONFIG[1].label}` },
  { value: 2, label: `P2 · ${PRIORITY_CONFIG[2].label}` },
  { value: 3, label: `P3 · ${PRIORITY_CONFIG[3].label}` },
  { value: 4, label: `P4 · ${PRIORITY_CONFIG[4].label}` },
]

const SORT_OPTIONS: { value: SortField; label: string }[] = [
  { value: 'sortOrder', label: 'Manual order' },
  { value: 'priority', label: 'Priority' },
  { value: 'dueDate', label: 'Due date' },
  { value: 'createdAt', label: 'Date created' },
]

export function Header({ title, sortBy, onSortChange }: HeaderProps) {
  const { filter, setFilter, clearFilter } = useTaskStore()

  const activeCount = [
    filter.status,
    filter.priority,
    filter.tags?.length,
  ].filter(Boolean).length

  return (
    <div className="flex flex-col gap-2 px-3 py-3 border-b border-border">
      {/* Title row */}
      <div className="flex items-center gap-2">
        <h2 className="text-lg font-semibold flex-1">{title}</h2>

        {/* Active filter badge */}
        {activeCount > 0 && (
          <Badge variant="secondary" className="text-xs">
            {activeCount} filter{activeCount > 1 ? 's' : ''}
          </Badge>
        )}

        {/* Clear filters */}
        {activeCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-xs text-muted-foreground"
            onClick={clearFilter}
          >
            <X className="h-3 w-3 mr-1" />
            Clear
          </Button>
        )}
      </div>

      {/* Filter + sort row */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* Status filter */}
        <Select
          value={filter.status ?? 'all'}
          onValueChange={(v) =>
            setFilter({ status: v === 'all' ? undefined : (v as TaskStatus) })
          }
        >
          <SelectTrigger className="h-7 w-32 text-xs">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {STATUS_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Priority filter */}
        <Select
          value={filter.priority?.toString() ?? 'all'}
          onValueChange={(v) =>
            setFilter({ priority: v === 'all' ? undefined : (Number(v) as TaskPriority) })
          }
        >
          <SelectTrigger className="h-7 w-36 text-xs">
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All priorities</SelectItem>
            {PRIORITY_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value.toString()}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Sort */}
        <div className="flex items-center gap-1 ml-auto">
          <ArrowUpDown className="h-3 w-3 text-muted-foreground" />
          <Select value={sortBy} onValueChange={(v) => onSortChange(v as SortField)}>
            <SelectTrigger className="h-7 w-36 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  )
}
