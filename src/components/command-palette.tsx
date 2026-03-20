// Command palette — opens with Cmd+K, fuzzy search across tasks and actions

import { useCallback } from 'react'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { useUIStore } from '@/stores/ui-store'
import { useTaskStore } from '@/stores/task-store'
import { useTheme } from '@/hooks/use-theme'
import { useTasks } from '@/hooks/use-tasks'
import { useTaskInputFocus } from '@/hooks/use-task-input-focus'
import {
  Inbox,
  Calendar,
  CalendarDays,
  Sun,
  PanelLeft,
  Focus,
  Plus,
} from 'lucide-react'

export function CommandPalette() {
  const { commandPaletteOpen, setCommandPaletteOpen, toggleSidebar, setFocusMode, focusMode } =
    useUIStore()
  const { setFilter, clearFilter, setSelectedTaskId } = useTaskStore()
  const { theme, setTheme } = useTheme()
  const tasks = useTasks('sortOrder')
  const { focusInput } = useTaskInputFocus()

  const close = useCallback(() => setCommandPaletteOpen(false), [setCommandPaletteOpen])

  const run = useCallback(
    (fn: () => void) => {
      close()
      fn()
    },
    [close]
  )

  const recentTasks = tasks.slice(0, 8)

  return (
    <Dialog open={commandPaletteOpen} onOpenChange={setCommandPaletteOpen}>
      <DialogContent className="overflow-hidden p-0 shadow-2xl max-w-lg">
        <Command className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group]:not([hidden])_~[cmdk-group]]:pt-0 [&_[cmdk-group]]:px-2 [&_[cmdk-input-wrapper]_svg]:h-5 [&_[cmdk-input-wrapper]_svg]:w-5 [&_[cmdk-input]]:h-12 [&_[cmdk-item]]:px-2 [&_[cmdk-item]]:py-3 [&_[cmdk-item]_svg]:h-5 [&_[cmdk-item]_svg]:w-5">
          <CommandInput placeholder="Search tasks or run a command..." />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>

            {/* Tasks group */}
            {recentTasks.length > 0 && (
              <CommandGroup heading="Tasks">
                {recentTasks.map((task) => (
                  <CommandItem
                    key={task.id}
                    value={task.title}
                    onSelect={() =>
                      run(() => {
                        clearFilter()
                        setSelectedTaskId(task.id)
                      })
                    }
                  >
                    <span
                      className={
                        task.status === 'done'
                          ? 'line-through text-muted-foreground'
                          : ''
                      }
                    >
                      {task.title}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}

            <CommandSeparator />

            {/* Actions group */}
            <CommandGroup heading="Actions">
              <CommandItem
                value="new task"
                onSelect={() => run(() => setTimeout(focusInput, 50))}
              >
                <Plus className="mr-2 h-4 w-4" />
                New Task
                <span className="ml-auto text-xs text-muted-foreground">N</span>
              </CommandItem>

              <CommandItem
                value="toggle theme dark light"
                onSelect={() =>
                  run(() => setTheme(theme === 'dark' ? 'light' : 'dark'))
                }
              >
                <Sun className="mr-2 h-4 w-4" />
                Toggle Theme
              </CommandItem>

              <CommandItem
                value="toggle sidebar"
                onSelect={() => run(toggleSidebar)}
              >
                <PanelLeft className="mr-2 h-4 w-4" />
                Toggle Sidebar
              </CommandItem>

              <CommandItem
                value="focus mode"
                onSelect={() => run(() => setFocusMode(!focusMode))}
              >
                <Focus className="mr-2 h-4 w-4" />
                {focusMode ? 'Exit Focus Mode' : 'Enter Focus Mode'}
              </CommandItem>
            </CommandGroup>

            <CommandSeparator />

            {/* Navigation group */}
            <CommandGroup heading="Navigate">
              <CommandItem
                value="inbox all tasks"
                onSelect={() => run(clearFilter)}
              >
                <Inbox className="mr-2 h-4 w-4" />
                Inbox
              </CommandItem>

              <CommandItem
                value="today due today"
                onSelect={() =>
                  run(() => setFilter({ smartFilter: 'today', projectId: undefined }))
                }
              >
                <Calendar className="mr-2 h-4 w-4" />
                Today
              </CommandItem>

              <CommandItem
                value="upcoming next 7 days"
                onSelect={() =>
                  run(() => setFilter({ smartFilter: 'upcoming', projectId: undefined }))
                }
              >
                <CalendarDays className="mr-2 h-4 w-4" />
                Upcoming
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  )
}
