// Task CRUD store — thin command layer over Dexie.js
// UI reads come from useLiveQuery hooks, not this store's state

import { create } from 'zustand'
import { nanoid } from 'nanoid'
import { addDays, addWeeks, addMonths } from 'date-fns'
import { db } from '@/db/schema'
import { DEFAULT_PROJECT_ID } from '@/lib/constants'
import type { Task, TaskFilter, NewTask } from '@/lib/types'

/** Compute next due date based on recur pattern */
function nextDueDate(dueDate: Date, pattern: string): Date {
  const base = new Date(dueDate)
  if (pattern === 'daily')   return addDays(base, 1)
  if (pattern === 'weekly')  return addWeeks(base, 1)
  if (pattern === 'monthly') return addMonths(base, 1)
  return addDays(base, 1)
}

interface TaskStore {
  filter: TaskFilter
  selectedTaskId: string | null
  lastDeletedTask: Task | null

  // Task mutations (write to Dexie)
  addTask: (task: NewTask) => Promise<string>
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>
  deleteTask: (id: string) => Promise<void>
  undoDelete: () => Promise<void>
  toggleComplete: (id: string) => Promise<void>
  reorderTasks: (taskIds: string[]) => Promise<void>

  // UI state
  setFilter: (filter: Partial<TaskFilter>) => void
  clearFilter: () => void
  setSelectedTaskId: (id: string | null) => void
}

export const useTaskStore = create<TaskStore>((set, get) => ({
  filter: {},
  selectedTaskId: null,
  lastDeletedTask: null,

  addTask: async (newTask) => {
    // Determine sortOrder: place at end of current list
    const count = await db.tasks.count()
    const id = nanoid()
    const now = new Date()

    const task: Task = {
      id,
      title: newTask.title,
      description: newTask.description ?? '',
      status: newTask.status ?? 'todo',
      priority: newTask.priority ?? 3,
      projectId: newTask.projectId ?? DEFAULT_PROJECT_ID,
      dueDate: newTask.dueDate ?? null,
      tags: newTask.tags ?? [],
      sortOrder: (newTask.sortOrder ?? count) * 1000,
      isRecurring: newTask.isRecurring ?? false,
      recurPattern: newTask.recurPattern ?? null,
      createdAt: now,
      updatedAt: now,
      completedAt: null,
    }

    await db.tasks.add(task)
    return id
  },

  updateTask: async (id, updates) => {
    await db.tasks.update(id, { ...updates, updatedAt: new Date() })
  },

  deleteTask: async (id) => {
    const task = await db.tasks.get(id)
    await db.tasks.delete(id)
    set((s) => ({
      selectedTaskId: s.selectedTaskId === id ? null : s.selectedTaskId,
      lastDeletedTask: task ?? null,
    }))
  },

  undoDelete: async () => {
    const { lastDeletedTask } = get()
    if (!lastDeletedTask) return
    await db.tasks.add(lastDeletedTask)
    set({ lastDeletedTask: null })
  },

  toggleComplete: async (id) => {
    const task = await db.tasks.get(id)
    if (!task) return

    const isDone = task.status === 'done'
    const now = new Date()

    await db.tasks.update(id, {
      status: isDone ? 'todo' : 'done',
      completedAt: isDone ? null : now,
      updatedAt: now,
    })

    // On completion of a recurring task: spawn next occurrence
    if (!isDone && task.isRecurring && task.recurPattern && task.dueDate) {
      const nextId = nanoid()
      const next: Task = {
        ...task,
        id: nextId,
        status: 'todo',
        completedAt: null,
        dueDate: nextDueDate(new Date(task.dueDate), task.recurPattern),
        sortOrder: task.sortOrder + 1,
        createdAt: now,
        updatedAt: now,
      }
      await db.tasks.add(next)
    }
  },

  // Reassign fractional sortOrder after drag-drop reorder
  reorderTasks: async (taskIds) => {
    const updates = taskIds.map((id, index) =>
      db.tasks.update(id, { sortOrder: index * 1000, updatedAt: new Date() })
    )
    await Promise.all(updates)
  },

  setFilter: (filter) => set((s) => ({ filter: { ...s.filter, ...filter } })),
  clearFilter: () => set({ filter: {} }),
  setSelectedTaskId: (id) => set({ selectedTaskId: id }),
}))
