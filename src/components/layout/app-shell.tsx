// Root layout — sidebar + header + task list OR kanban board with scroll area
// Mounts global keyboard shortcuts, command palette, undo toast, and focus mode overlay

import { useState, useMemo } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { TooltipProvider } from '@/components/ui/tooltip'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Sidebar } from './sidebar'
import { Header } from './header'
import { TaskList } from '@/components/task/task-list'
import { KanbanBoard } from '@/components/kanban/kanban-board'
import { FocusMode } from '@/components/focus-mode'
import { CommandPalette } from '@/components/command-palette'
import { UndoToast } from '@/components/undo-toast'
import { TaskInputFocusContext, useTaskInputFocusProvider } from '@/hooks/use-task-input-focus'
import { useKeyboardShortcuts } from '@/hooks/use-keyboard-shortcuts'
import { useUIStore } from '@/stores/ui-store'
import { useTaskStore } from '@/stores/task-store'
import { useProjects } from '@/hooks/use-tasks'
import { useTasks } from '@/hooks/use-tasks'
import type { SortField } from '@/hooks/use-tasks'

/** Derives a human-readable title from current filter state */
function useListTitle(projects: ReturnType<typeof useProjects>): string {
  const { filter } = useTaskStore()
  if (filter.smartFilter === 'today') return 'Today'
  if (filter.smartFilter === 'upcoming') return 'Upcoming'
  if (filter.projectId) {
    const project = projects.find((p) => p.id === filter.projectId)
    return project?.name ?? 'Project'
  }
  return 'Inbox'
}

/** Inner shell that has access to focus context — needs to be inside provider */
function ShellContent() {
  const { sidebarOpen, viewMode } = useUIStore()
  const { filter } = useTaskStore()
  const projects = useProjects()
  const [sortBy, setSortBy] = useState<SortField>('sortOrder')
  const title = useListTitle(projects)
  const tasks = useTasks(sortBy)

  // Provide task list to keyboard shortcut handler (lightweight shape)
  const taskShapes = useMemo(
    () => tasks.map((t) => ({ id: t.id, status: t.status })),
    [tasks]
  )
  useKeyboardShortcuts({ tasks: taskShapes })

  // Animate when view or filter changes
  const animationKey = viewMode + JSON.stringify(filter)

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background">
      {/* Sidebar */}
      {sidebarOpen && <Sidebar />}

      {/* Main content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {viewMode === 'kanban' ? (
          <AnimatePresence mode="wait">
            <motion.div
              key={animationKey}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="flex-1 flex flex-col overflow-hidden"
            >
              <KanbanBoard />
            </motion.div>
          </AnimatePresence>
        ) : (
          <div className="flex-1 flex flex-col overflow-hidden max-w-3xl w-full mx-auto">
            {/* Filter / sort header */}
            <Header title={title} sortBy={sortBy} onSortChange={setSortBy} />

            {/* Animated content area */}
            <AnimatePresence mode="wait">
              <motion.div
                key={animationKey}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="flex-1 overflow-hidden"
              >
                <ScrollArea className="h-full">
                  <div className="py-4 px-4">
                    <TaskList sortBy={sortBy} />
                  </div>
                </ScrollArea>
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </main>

      {/* Global overlays */}
      <FocusMode />
      <CommandPalette />
      <UndoToast />
    </div>
  )
}

export function AppShell() {
  const focusProviderValue = useTaskInputFocusProvider()

  return (
    <TooltipProvider delayDuration={500}>
      <TaskInputFocusContext.Provider value={focusProviderValue}>
        <ShellContent />
      </TaskInputFocusContext.Provider>
    </TooltipProvider>
  )
}
