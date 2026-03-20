// FlowTask IndexedDB database via Dexie.js
// Zustand writes here; UI reads via liveQuery hooks (no state duplication)

import Dexie, { type EntityTable } from 'dexie'
import type { Task, Project } from '@/lib/types'
import { DEFAULT_PROJECT } from '@/lib/constants'

class FlowTaskDB extends Dexie {
  tasks!: EntityTable<Task, 'id'>
  projects!: EntityTable<Project, 'id'>

  constructor() {
    super('flowtask-db')

    this.version(1).stores({
      // Indexed fields: & = primary key, * = multi-entry index
      tasks:    '&id, status, priority, projectId, dueDate, sortOrder, createdAt, *tags',
      projects: '&id, sortOrder',
    })
  }
}

export const db = new FlowTaskDB()

// Seed default inbox project on first run
db.on('populate', async () => {
  await db.projects.add(DEFAULT_PROJECT)
})
