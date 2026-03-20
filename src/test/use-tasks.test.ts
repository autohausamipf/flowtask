// Unit tests for applyFilters and applySort pure functions

import { describe, it, expect, vi } from 'vitest'
import { applyFilters, applySort } from '@/hooks/use-tasks'
import type { Task } from '@/lib/types'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: Math.random().toString(36).slice(2),
    title: 'Task',
    description: '',
    status: 'todo',
    priority: 3,
    projectId: 'inbox',
    dueDate: null,
    tags: [],
    sortOrder: 0,
    isRecurring: false,
    recurPattern: null,
    createdAt: new Date('2025-01-01'),
    updatedAt: new Date('2025-01-01'),
    completedAt: null,
    ...overrides,
  }
}

// ---------------------------------------------------------------------------
// applyFilters
// ---------------------------------------------------------------------------

describe('applyFilters', () => {
  it('filters by status', () => {
    const tasks = [
      makeTask({ status: 'todo' }),
      makeTask({ status: 'done' }),
      makeTask({ status: 'in_progress' }),
    ]
    const result = applyFilters(tasks, { status: 'done' })
    expect(result).toHaveLength(1)
    expect(result[0].status).toBe('done')
  })

  it('filters by priority', () => {
    const tasks = [
      makeTask({ priority: 1 }),
      makeTask({ priority: 2 }),
      makeTask({ priority: 3 }),
    ]
    const result = applyFilters(tasks, { priority: 2 })
    expect(result).toHaveLength(1)
    expect(result[0].priority).toBe(2)
  })

  it('smartFilter "today" returns only tasks due today', () => {
    const FIXED = new Date('2025-06-15T10:00:00.000Z')
    vi.useFakeTimers()
    vi.setSystemTime(FIXED)

    const today = new Date('2025-06-15T08:00:00.000Z')
    const tomorrow = new Date('2025-06-16T08:00:00.000Z')

    const tasks = [
      makeTask({ dueDate: today }),
      makeTask({ dueDate: tomorrow }),
      makeTask({ dueDate: null }),
    ]
    const result = applyFilters(tasks, { smartFilter: 'today' })
    expect(result).toHaveLength(1)
    expect(result[0].dueDate).toBe(today)

    vi.useRealTimers()
  })

  it('smartFilter "upcoming" returns tasks due in next 1–7 days', () => {
    const FIXED = new Date('2025-06-15T10:00:00.000Z')
    vi.useFakeTimers()
    vi.setSystemTime(FIXED)

    // today — should NOT be included (upcoming = strictly after today)
    const today = new Date('2025-06-15T12:00:00.000Z')
    // tomorrow — should be included
    const tomorrow = new Date('2025-06-16T12:00:00.000Z')
    // 7 days out — should be included
    const sevenDays = new Date('2025-06-22T12:00:00.000Z')
    // 8 days out — should NOT be included
    const eightDays = new Date('2025-06-23T12:00:00.000Z')

    const tasks = [
      makeTask({ dueDate: today }),
      makeTask({ dueDate: tomorrow }),
      makeTask({ dueDate: sevenDays }),
      makeTask({ dueDate: eightDays }),
      makeTask({ dueDate: null }),
    ]
    const result = applyFilters(tasks, { smartFilter: 'upcoming' })
    expect(result).toHaveLength(2)
    const dueDates = result.map((t) => t.dueDate?.toISOString())
    expect(dueDates).toContain(tomorrow.toISOString())
    expect(dueDates).toContain(sevenDays.toISOString())

    vi.useRealTimers()
  })

  it('returns all tasks when filter is empty', () => {
    const tasks = [makeTask(), makeTask(), makeTask()]
    const result = applyFilters(tasks, {})
    expect(result).toHaveLength(3)
  })
})

// ---------------------------------------------------------------------------
// applySort
// ---------------------------------------------------------------------------

describe('applySort', () => {
  it('sorts by priority ascending (1=urgent first)', () => {
    const tasks = [
      makeTask({ priority: 4 }),
      makeTask({ priority: 1 }),
      makeTask({ priority: 3 }),
      makeTask({ priority: 2 }),
    ]
    const result = applySort(tasks, 'priority')
    expect(result.map((t) => t.priority)).toEqual([1, 2, 3, 4])
  })

  it('sorts by dueDate ascending, nulls last', () => {
    const d1 = new Date('2025-06-10')
    const d2 = new Date('2025-06-20')
    const tasks = [
      makeTask({ dueDate: null }),
      makeTask({ dueDate: d2 }),
      makeTask({ dueDate: d1 }),
    ]
    const result = applySort(tasks, 'dueDate')
    expect(result[0].dueDate).toBe(d1)
    expect(result[1].dueDate).toBe(d2)
    expect(result[2].dueDate).toBeNull()
  })

  it('sorts by sortOrder ascending (default)', () => {
    const tasks = [
      makeTask({ sortOrder: 3000 }),
      makeTask({ sortOrder: 1000 }),
      makeTask({ sortOrder: 2000 }),
    ]
    const result = applySort(tasks, 'sortOrder')
    expect(result.map((t) => t.sortOrder)).toEqual([1000, 2000, 3000])
  })

  it('does not mutate original array', () => {
    const tasks = [makeTask({ priority: 3 }), makeTask({ priority: 1 })]
    const original = [...tasks]
    applySort(tasks, 'priority')
    expect(tasks[0]).toBe(original[0])
    expect(tasks[1]).toBe(original[1])
  })
})
