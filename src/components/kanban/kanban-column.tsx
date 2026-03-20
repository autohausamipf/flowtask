// Droppable Kanban column — one per task status

import { useDroppable } from '@dnd-kit/core'
import { ScrollArea } from '@/components/ui/scroll-area'
import { KanbanTaskCard } from './kanban-task-card'
import { useTaskStore } from '@/stores/task-store'
import { cn } from '@/lib/utils'
import type { Task, TaskStatus } from '@/lib/types'

interface KanbanColumnProps {
  status: TaskStatus
  label: string
  tasks: Task[]
  colorClass: string
}

export function KanbanColumn({ status, label, tasks, colorClass }: KanbanColumnProps) {
  const { selectedTaskId } = useTaskStore()
  const { setNodeRef, isOver } = useDroppable({ id: status })

  return (
    <div className="flex flex-col flex-1 min-w-[260px] max-w-[320px]">
      {/* Column header */}
      <div className="flex items-center gap-2 mb-3 px-1">
        <span className={cn('h-2.5 w-2.5 rounded-full', colorClass)} />
        <h3 className="text-sm font-semibold text-foreground">{label}</h3>
        <span className="ml-auto text-xs font-medium text-muted-foreground bg-muted rounded-full px-2 py-0.5">
          {tasks.length}
        </span>
      </div>

      {/* Droppable card list */}
      <div
        ref={setNodeRef}
        className={cn(
          'flex-1 rounded-xl border-2 border-dashed transition-colors min-h-[200px]',
          isOver ? 'border-primary/50 bg-primary/5' : 'border-transparent bg-muted/30'
        )}
      >
        <ScrollArea className="h-full max-h-[calc(100vh-220px)]">
          <div className="flex flex-col gap-2 p-2">
            {tasks.map((task) => (
              <KanbanTaskCard
                key={task.id}
                task={task}
                isSelected={selectedTaskId === task.id}
              />
            ))}
            {tasks.length === 0 && (
              <p className="text-center text-xs text-muted-foreground py-8">
                Drop tasks here
              </p>
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  )
}
