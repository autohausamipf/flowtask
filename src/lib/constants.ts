// App-wide constants

import type { TaskPriority, TaskStatus } from './types'

export const PRIORITY_CONFIG: Record<TaskPriority, { label: string; color: string; bgColor: string }> = {
  1: { label: 'Urgent', color: 'text-red-500', bgColor: 'bg-red-500/10' },
  2: { label: 'High',   color: 'text-orange-500', bgColor: 'bg-orange-500/10' },
  3: { label: 'Medium', color: 'text-yellow-500', bgColor: 'bg-yellow-500/10' },
  4: { label: 'Low',    color: 'text-slate-400', bgColor: 'bg-slate-400/10' },
}

export const STATUS_CONFIG: Record<TaskStatus, { label: string; icon: string }> = {
  todo:        { label: 'To Do',       icon: '○' },
  in_progress: { label: 'In Progress', icon: '◑' },
  done:        { label: 'Done',        icon: '●' },
}

export const DEFAULT_PROJECT_ID = 'inbox'

export const DEFAULT_PROJECT = {
  id: DEFAULT_PROJECT_ID,
  name: 'Inbox',
  color: '#6366f1',
  icon: '📥',
  sortOrder: 0,
  createdAt: new Date(),
}

// Keyboard shortcut descriptions shown in command palette
export const KEYBOARD_SHORTCUTS = [
  { key: 'n',          description: 'New task' },
  { key: 'j / ↓',     description: 'Navigate down' },
  { key: 'k / ↑',     description: 'Navigate up' },
  { key: 'Enter',      description: 'Edit selected task' },
  { key: 'Space',      description: 'Toggle complete' },
  { key: 'Backspace',  description: 'Delete task' },
  { key: 'Escape',     description: 'Cancel / close' },
  { key: '⌘K',        description: 'Command palette' },
  { key: '⌘/',        description: 'Show shortcuts' },
] as const
