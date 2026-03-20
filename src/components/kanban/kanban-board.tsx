// Main Kanban board — DndContext with 3 droppable status columns

import { DndContext, rectIntersection, type DragEndEvent } from '@dnd-kit/core'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/db/schema'
import { useTaskStore } from '@/stores/task-store'
import { KanbanColumn } from './kanban-column'
import type { TaskStatus } from '@/lib/types'

const COLUMNS: { status: TaskStatus; label: string; colorClass: string }[] = [
  { status: 'todo',        label: 'To Do',       colorClass: 'bg-slate-400' },
  { status: 'in_progress', label: 'In Progress',  colorClass: 'bg-amber-400' },
  { status: 'done',        label: 'Done',         colorClass: 'bg-emerald-500' },
]

export function KanbanBoard() {
  const { updateTask } = useTaskStore()

  const tasks = useLiveQuery(() => db.tasks.orderBy('sortOrder').toArray(), []) ?? []

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event
    if (!over) return

    const taskId = active.id as string
    const newStatus = over.id as TaskStatus

    // Only update if the status actually changed
    const task = tasks.find((t) => t.id === taskId)
    if (!task || task.status === newStatus) return

    await updateTask(taskId, { status: newStatus })
  }

  return (
    <DndContext collisionDetection={rectIntersection} onDragEnd={handleDragEnd}>
      <div className="flex gap-4 h-full px-4 py-4 overflow-x-auto">
        {COLUMNS.map(({ status, label, colorClass }) => (
          <KanbanColumn
            key={status}
            status={status}
            label={label}
            colorClass={colorClass}
            tasks={tasks.filter((t) => t.status === status)}
          />
        ))}
      </div>
    </DndContext>
  )
}
