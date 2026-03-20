// Smart filter hooks — today, upcoming, and per-project task counts

import { useLiveQuery } from 'dexie-react-hooks'
import { isToday, isAfter, isBefore, addDays, startOfDay, endOfDay } from 'date-fns'
import { db } from '@/db/schema'
import type { Task } from '@/lib/types'

/** Tasks due today (non-done) */
export function useTodayTasks(): Task[] {
  return useLiveQuery(async () => {
    const today = startOfDay(new Date())
    const todayEnd = endOfDay(new Date())
    return db.tasks
      .where('dueDate')
      .between(today, todayEnd, true, true)
      .filter((t) => t.status !== 'done')
      .toArray()
  }, []) ?? []
}

/** Tasks due in the next 7 days (excludes today, non-done) */
export function useUpcomingTasks(): Task[] {
  return useLiveQuery(async () => {
    const tomorrow = startOfDay(addDays(new Date(), 1))
    const weekEnd = endOfDay(addDays(new Date(), 7))
    return db.tasks
      .where('dueDate')
      .between(tomorrow, weekEnd, true, true)
      .filter((t) => t.status !== 'done')
      .toArray()
  }, []) ?? []
}

/** Returns count of non-done tasks per projectId */
export function useTaskCountByProject(): Record<string, number> {
  return useLiveQuery(async () => {
    const tasks = await db.tasks.filter((t) => t.status !== 'done').toArray()
    const counts: Record<string, number> = {}
    for (const task of tasks) {
      const key = task.projectId ?? 'inbox'
      counts[key] = (counts[key] ?? 0) + 1
    }
    return counts
  }, []) ?? {}
}

/** Checks if a date is within a range for use in filter logic */
export function isInUpcomingRange(date: Date | null): boolean {
  if (!date) return false
  const d = new Date(date)
  const tomorrow = startOfDay(addDays(new Date(), 1))
  const weekEnd = endOfDay(addDays(new Date(), 7))
  return isAfter(d, tomorrow) && isBefore(d, weekEnd)
}

/** Returns true if date is today */
export function isDateToday(date: Date | null): boolean {
  if (!date) return false
  return isToday(new Date(date))
}
