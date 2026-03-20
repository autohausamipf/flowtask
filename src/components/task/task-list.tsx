// Main task list container — DnD reordering for active tasks, AnimatePresence for done tasks

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCheck } from 'lucide-react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { TaskItem } from './task-item'
import { SortableTaskItem } from './sortable-task-item'
import { TaskInput } from './task-input'
import { useTasks } from '@/hooks/use-tasks'
import { useTaskStore } from '@/stores/task-store'
import type { SortField } from '@/hooks/use-tasks'
import type { Task } from '@/lib/types'

interface TaskListProps {
  projectId?: string
  sortBy?: SortField
}

export function TaskList({ projectId, sortBy = 'sortOrder' }: TaskListProps) {
  const tasks = useTasks(sortBy)
  const { selectedTaskId, setSelectedTaskId, reorderTasks } = useTaskStore()
  const [activeTask, setActiveTask] = useState<Task | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    })
  )

  const activeTasks = tasks.filter((t) => t.status !== 'done')
  const doneTasks = tasks.filter((t) => t.status === 'done')

  const handleDragStart = (event: DragStartEvent) => {
    const task = activeTasks.find((t) => t.id === event.active.id)
    setActiveTask(task ?? null)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveTask(null)
    const { active, over } = event
    if (!over || active.id === over.id) return

    const oldIndex = activeTasks.findIndex((t) => t.id === active.id)
    const newIndex = activeTasks.findIndex((t) => t.id === over.id)
    if (oldIndex === -1 || newIndex === -1) return

    const reordered = [...activeTasks]
    const [moved] = reordered.splice(oldIndex, 1)
    reordered.splice(newIndex, 0, moved)

    // Persist new order via store (updates sortOrder in Dexie)
    reorderTasks(reordered.map((t) => t.id))
  }

  return (
    <div className="flex flex-col">
      {/* New task input */}
      <div className="pb-3">
        <TaskInput projectId={projectId} />
      </div>

      {/* Active tasks with DnD */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={activeTasks.map((t) => t.id)}
          strategy={verticalListSortingStrategy}
        >
          <div>
            <AnimatePresence initial={false}>
              {activeTasks.length === 0 && doneTasks.length === 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center py-16 text-muted-foreground"
                >
                  <CheckCheck className="h-12 w-12 mb-3 opacity-30" />
                  <p className="text-sm">All clear! Add a task above.</p>
                </motion.div>
              )}
            </AnimatePresence>

            {activeTasks.map((task) => (
              <SortableTaskItem
                key={task.id}
                task={task}
                isSelected={selectedTaskId === task.id}
                onSelect={() =>
                  setSelectedTaskId(task.id === selectedTaskId ? null : task.id)
                }
              />
            ))}
          </div>
        </SortableContext>

        {/* Ghost overlay while dragging */}
        <DragOverlay dropAnimation={{ duration: 150, easing: 'ease' }}>
          {activeTask && (
            <div className="opacity-90 shadow-lg rounded-lg bg-background border border-border">
              <TaskItem task={activeTask} />
            </div>
          )}
        </DragOverlay>
      </DndContext>

      {/* Completed section */}
      {doneTasks.length > 0 && (
        <div className="mt-4">
          <p className="text-xs text-muted-foreground px-3 mb-1 uppercase tracking-wide">
            Completed ({doneTasks.length})
          </p>
          <AnimatePresence initial={false}>
            {doneTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                isSelected={selectedTaskId === task.id}
                onSelect={() =>
                  setSelectedTaskId(task.id === selectedTaskId ? null : task.id)
                }
              />
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}
