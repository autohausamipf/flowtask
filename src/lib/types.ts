// Core domain types for FlowTask

export type TaskStatus = 'todo' | 'in_progress' | 'done'
export type TaskPriority = 1 | 2 | 3 | 4 // P1=urgent, P4=low
export type Theme = 'light' | 'dark' | 'system'
export type ViewMode = 'list' | 'kanban'

export interface Task {
  id: string
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  projectId: string | null
  dueDate: Date | null
  tags: string[]
  sortOrder: number
  isRecurring: boolean
  recurPattern: string | null // 'daily' | 'weekly' | 'monthly'
  createdAt: Date
  updatedAt: Date
  completedAt: Date | null
}

export interface Project {
  id: string
  name: string
  color: string // hex
  icon: string  // emoji or lucide icon name
  sortOrder: number
  createdAt: Date
}

export type SmartFilter = 'today' | 'upcoming'

export type TaskFilter = {
  status?: TaskStatus
  projectId?: string | null
  priority?: TaskPriority
  tags?: string[]
  search?: string
  smartFilter?: SmartFilter
}

export type NewTask = Pick<Task, 'title'> & Partial<Omit<Task, 'id' | 'createdAt' | 'updatedAt'>>
