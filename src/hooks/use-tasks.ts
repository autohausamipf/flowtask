// Dexie liveQuery hooks — reactive reads with full filter + sort support

import { useLiveQuery } from 'dexie-react-hooks'
import { isToday, isAfter, addDays, startOfDay, endOfDay } from 'date-fns'
import { db } from '@/db/schema'
import { useTaskStore } from '@/stores/task-store'
import type { Task } from '@/lib/types'

export type SortField = 'sortOrder' | 'priority' | 'dueDate' | 'createdAt'

/** Applies all active filters to a task array */
export function applyFilters(tasks: Task[], filter: ReturnType<typeof useTaskStore.getState>['filter'] & { smartFilter?: string }): Task[] {
  let result = tasks

  if (filter.status) {
    result = result.filter((t) => t.status === filter.status)
  }

  if (filter.projectId !== undefined) {
    result = result.filter((t) => t.projectId === filter.projectId)
  }

  if (filter.priority) {
    result = result.filter((t) => t.priority === filter.priority)
  }

  if (filter.tags && filter.tags.length > 0) {
    result = result.filter((t) => filter.tags!.every((tag) => t.tags.includes(tag)))
  }

  if (filter.search) {
    const q = filter.search.toLowerCase()
    result = result.filter((t) => t.title.toLowerCase().includes(q))
  }

  // Smart filters
  if (filter.smartFilter === 'today') {
    result = result.filter((t) => t.dueDate && isToday(new Date(t.dueDate)))
  } else if (filter.smartFilter === 'upcoming') {
    const tomorrow = startOfDay(addDays(new Date(), 1))
    const weekEnd = endOfDay(addDays(new Date(), 7))
    result = result.filter((t) => {
      if (!t.dueDate) return false
      const d = new Date(t.dueDate)
      return isAfter(d, tomorrow) && d <= weekEnd
    })
  }

  return result
}

/** Sort tasks by field */
export function applySort(tasks: Task[], sortBy: SortField): Task[] {
  return [...tasks].sort((a, b) => {
    if (sortBy === 'priority') return a.priority - b.priority
    if (sortBy === 'dueDate') {
      if (!a.dueDate && !b.dueDate) return 0
      if (!a.dueDate) return 1
      if (!b.dueDate) return -1
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
    }
    if (sortBy === 'createdAt') {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    }
    // default: sortOrder
    return a.sortOrder - b.sortOrder
  })
}

/** Returns filtered + sorted tasks matching current store filter */
export function useTasks(sortBy: SortField = 'sortOrder'): Task[] {
  const { filter } = useTaskStore()

  return useLiveQuery(async () => {
    const all = await db.tasks.orderBy('sortOrder').toArray()
    const filtered = applyFilters(all, filter as Parameters<typeof applyFilters>[1])
    return applySort(filtered, sortBy)
  }, [filter, sortBy]) ?? []
}

/** Returns a single task by id */
export function useTask(id: string | null): Task | undefined {
  return useLiveQuery(() => (id ? db.tasks.get(id) : undefined), [id])
}

/** Returns all projects ordered by sortOrder */
export function useProjects() {
  return useLiveQuery(() => db.projects.orderBy('sortOrder').toArray(), []) ?? []
}
