// Unit tests for task-store actions — Dexie mocked via vi.mock

import { describe, it, expect, beforeEach, vi } from 'vitest'

// ---------------------------------------------------------------------------
// Hoist mock data so it's available inside vi.mock factory (hoisting-safe)
// ---------------------------------------------------------------------------

const { mockTasks, dbMock } = vi.hoisted(() => {
  const mockTasks: Record<string, unknown> = {}

  const dbMock = {
    tasks: {
      count: vi.fn(async () => Object.keys(mockTasks).length),
      add: vi.fn(async (task: { id: string }) => {
        mockTasks[task.id] = task
        return task.id
      }),
      get: vi.fn(async (id: string) => mockTasks[id] ?? undefined),
      update: vi.fn(async (id: string, updates: Record<string, unknown>) => {
        if (mockTasks[id]) {
          mockTasks[id] = { ...(mockTasks[id] as object), ...updates }
        }
      }),
      delete: vi.fn(async (id: string) => {
        delete mockTasks[id]
      }),
    },
  }

  return { mockTasks, dbMock }
})

vi.mock('@/db/schema', () => ({ db: dbMock }))

// ---------------------------------------------------------------------------

import { useTaskStore } from '@/stores/task-store'

function resetAll() {
  // Clear mock task data
  Object.keys(mockTasks).forEach((k) => delete mockTasks[k])
  // Clear call history on all mock fns
  Object.values(dbMock.tasks).forEach((fn) => {
    if (typeof fn === 'function' && 'mockClear' in fn) {
      (fn as ReturnType<typeof vi.fn>).mockClear()
    }
  })
  // Reset zustand store
  useTaskStore.setState({ filter: {}, selectedTaskId: null, lastDeletedTask: null })
}

describe('task-store', () => {
  beforeEach(resetAll)

  // -------------------------------------------------------------------------
  describe('addTask', () => {
    it('creates a task with correct defaults', async () => {
      const { addTask } = useTaskStore.getState()
      const id = await addTask({ title: 'Test task' })

      expect(id).toBeTruthy()
      expect(dbMock.tasks.add).toHaveBeenCalledOnce()

      const added = dbMock.tasks.add.mock.calls[0][0] as Record<string, unknown>
      expect(added.id).toBe(id)
      expect(added.title).toBe('Test task')
      expect(added.status).toBe('todo')
      expect(added.priority).toBe(3)
      expect(added.description).toBe('')
      expect(added.tags).toEqual([])
      expect(added.completedAt).toBeNull()
      expect(added.isRecurring).toBe(false)
    })

    it('respects provided priority and tags', async () => {
      const { addTask } = useTaskStore.getState()
      await addTask({ title: 'High priority', priority: 1, tags: ['work'] })

      const added = dbMock.tasks.add.mock.calls[0][0] as Record<string, unknown>
      expect(added.priority).toBe(1)
      expect(added.tags).toEqual(['work'])
    })
  })

  // -------------------------------------------------------------------------
  describe('toggleComplete', () => {
    it('changes status to "done" and sets completedAt when task is todo', async () => {
      const { addTask, toggleComplete } = useTaskStore.getState()
      const id = await addTask({ title: 'Toggle me' })

      await toggleComplete(id)

      expect(dbMock.tasks.update).toHaveBeenCalled()
      const [updatedId, updates] = dbMock.tasks.update.mock.calls[0] as [string, Record<string, unknown>]
      expect(updatedId).toBe(id)
      expect(updates.status).toBe('done')
      expect(updates.completedAt).toBeInstanceOf(Date)
    })

    it('changes status back to "todo" and clears completedAt when task is done', async () => {
      const { addTask, toggleComplete } = useTaskStore.getState()
      const id = await addTask({ title: 'Toggle back', status: 'done' })
      // Patch the stored record to reflect done state (db.get returns this)
      ;(mockTasks[id] as Record<string, unknown>).status = 'done'

      await toggleComplete(id)

      const lastCall = dbMock.tasks.update.mock.calls.at(-1) as [string, Record<string, unknown>]
      expect(lastCall[1].status).toBe('todo')
      expect(lastCall[1].completedAt).toBeNull()
    })
  })

  // -------------------------------------------------------------------------
  describe('deleteTask + undoDelete', () => {
    it('deleteTask removes the record and saves lastDeletedTask', async () => {
      const { addTask, deleteTask } = useTaskStore.getState()
      const id = await addTask({ title: 'Delete me' })

      await deleteTask(id)

      expect(dbMock.tasks.delete).toHaveBeenCalledWith(id)
      const { lastDeletedTask } = useTaskStore.getState()
      expect(lastDeletedTask).not.toBeNull()
      expect((lastDeletedTask as { id: string }).id).toBe(id)
    })

    it('undoDelete restores the task and clears lastDeletedTask', async () => {
      const { addTask, deleteTask, undoDelete } = useTaskStore.getState()
      const id = await addTask({ title: 'Undo me' })
      await deleteTask(id)

      await undoDelete()

      // add called twice: initial creation + restore
      expect(dbMock.tasks.add).toHaveBeenCalledTimes(2)
      expect(useTaskStore.getState().lastDeletedTask).toBeNull()
    })

    it('undoDelete is a no-op when nothing was deleted', async () => {
      const { undoDelete } = useTaskStore.getState()
      await undoDelete()
      expect(dbMock.tasks.add).not.toHaveBeenCalled()
    })
  })

  // -------------------------------------------------------------------------
  describe('setFilter + clearFilter', () => {
    it('setFilter merges partial filter into state', () => {
      const { setFilter } = useTaskStore.getState()
      setFilter({ status: 'done' })
      expect(useTaskStore.getState().filter.status).toBe('done')
    })

    it('setFilter preserves existing keys when adding new ones', () => {
      const { setFilter } = useTaskStore.getState()
      setFilter({ status: 'todo' })
      setFilter({ priority: 2 })
      const { filter } = useTaskStore.getState()
      expect(filter.status).toBe('todo')
      expect(filter.priority).toBe(2)
    })

    it('clearFilter resets filter to empty object', () => {
      const { setFilter, clearFilter } = useTaskStore.getState()
      setFilter({ status: 'done', priority: 1 })
      clearFilter()
      expect(useTaskStore.getState().filter).toEqual({})
    })
  })
})
