// Enhanced sidebar — smart filters, project task counts, create project button

import { useState } from 'react'
import { Sun, Moon, Monitor, LayoutList, Columns3, Plus, Inbox, Calendar, CalendarDays } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { Badge } from '@/components/ui/badge'
import { CreateProjectDialog } from '@/components/project/create-project-dialog'
import { useProjects } from '@/hooks/use-tasks'
import { useTaskCountByProject, useTodayTasks, useUpcomingTasks } from '@/hooks/use-smart-filters'
import { useTaskStore } from '@/stores/task-store'
import { useUIStore } from '@/stores/ui-store'
import { useTheme } from '@/hooks/use-theme'
import { cn } from '@/lib/utils'
import type { Theme, ViewMode } from '@/lib/types'

export function Sidebar() {
  const projects = useProjects()
  const { filter, setFilter, clearFilter } = useTaskStore()
  const { viewMode, setViewMode } = useUIStore()
  const { theme, setTheme } = useTheme()
  const taskCounts = useTaskCountByProject()
  const todayTasks = useTodayTasks()
  const upcomingTasks = useUpcomingTasks()
  const [createOpen, setCreateOpen] = useState(false)

  const themeOptions: { value: Theme; icon: React.ReactNode; label: string }[] = [
    { value: 'light',  icon: <Sun className="h-3.5 w-3.5" />,     label: 'Light' },
    { value: 'dark',   icon: <Moon className="h-3.5 w-3.5" />,    label: 'Dark' },
    { value: 'system', icon: <Monitor className="h-3.5 w-3.5" />, label: 'System' },
  ]

  const viewOptions: { value: ViewMode; icon: React.ReactNode; label: string }[] = [
    { value: 'list',   icon: <LayoutList className="h-3.5 w-3.5" />, label: 'List' },
    { value: 'kanban', icon: <Columns3 className="h-3.5 w-3.5" />,   label: 'Kanban' },
  ]

  const smartFilters = [
    {
      id: 'all',
      label: 'Inbox',
      icon: <Inbox className="h-3.5 w-3.5" />,
      count: Object.values(taskCounts).reduce((a, b) => a + b, 0),
      active: !filter.smartFilter && filter.projectId === undefined,
      onClick: () => clearFilter(),
    },
    {
      id: 'today',
      label: 'Today',
      icon: <Calendar className="h-3.5 w-3.5" />,
      count: todayTasks.length,
      active: filter.smartFilter === 'today',
      onClick: () => setFilter({ smartFilter: 'today', projectId: undefined }),
    },
    {
      id: 'upcoming',
      label: 'Upcoming',
      icon: <CalendarDays className="h-3.5 w-3.5" />,
      count: upcomingTasks.length,
      active: filter.smartFilter === 'upcoming',
      onClick: () => setFilter({ smartFilter: 'upcoming', projectId: undefined }),
    },
  ]

  return (
    <aside className="w-56 flex flex-col h-full bg-muted/30 border-r border-border px-2 py-3 shrink-0">
      {/* App brand */}
      <div className="px-2 py-1 mb-3">
        <span className="text-base font-bold tracking-tight text-primary">FlowTask</span>
        <p className="text-[10px] text-muted-foreground">Stay in flow.</p>
      </div>

      <Separator className="mb-3" />

      {/* Smart filters */}
      <p className="text-[10px] uppercase tracking-widest text-muted-foreground px-2 mb-1">Filters</p>
      <nav className="flex flex-col gap-0.5 mb-3">
        {smartFilters.map((sf) => (
          <button
            key={sf.id}
            onClick={sf.onClick}
            className={cn(
              'flex items-center gap-2 px-2 py-1.5 rounded-md text-sm transition-colors text-left w-full',
              'hover:bg-accent hover:text-accent-foreground',
              sf.active && 'bg-accent text-accent-foreground font-medium'
            )}
          >
            <span className="text-muted-foreground">{sf.icon}</span>
            <span className="truncate flex-1">{sf.label}</span>
            {sf.count > 0 && (
              <Badge variant="secondary" className="h-4 px-1.5 text-[10px] font-normal">
                {sf.count}
              </Badge>
            )}
          </button>
        ))}
      </nav>

      <Separator className="mb-3" />

      {/* Projects */}
      <div className="flex items-center justify-between px-2 mb-1">
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Projects</p>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              size="icon"
              variant="ghost"
              className="h-5 w-5"
              onClick={() => setCreateOpen(true)}
              aria-label="New project"
            >
              <Plus className="h-3 w-3" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right">New project</TooltipContent>
        </Tooltip>
      </div>

      <nav className="flex flex-col gap-0.5">
        {projects.map((project) => {
          const isActive =
            !filter.smartFilter &&
            (filter.projectId === project.id ||
              (!filter.projectId && project.id === 'inbox'))
          const count = taskCounts[project.id] ?? 0

          return (
            <button
              key={project.id}
              onClick={() => setFilter({ projectId: project.id === 'inbox' ? undefined : project.id, smartFilter: undefined })}
              className={cn(
                'flex items-center gap-2 px-2 py-1.5 rounded-md text-sm transition-colors text-left w-full',
                'hover:bg-accent hover:text-accent-foreground',
                isActive && 'bg-accent text-accent-foreground font-medium'
              )}
            >
              <span>{project.icon}</span>
              <span className="truncate flex-1">{project.name}</span>
              {count > 0 && (
                <Badge variant="secondary" className="h-4 px-1.5 text-[10px] font-normal">
                  {count}
                </Badge>
              )}
            </button>
          )
        })}
      </nav>

      {/* Spacer */}
      <div className="flex-1" />

      <Separator className="mb-3" />

      {/* View mode toggle */}
      <div className="px-2 mb-2">
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">View</p>
        <div className="flex gap-1">
          {viewOptions.map((opt) => (
            <Tooltip key={opt.value}>
              <TooltipTrigger asChild>
                <Button
                  size="icon"
                  variant={viewMode === opt.value ? 'secondary' : 'ghost'}
                  className="h-7 w-7"
                  onClick={() => setViewMode(opt.value)}
                  aria-label={`${opt.label} view`}
                >
                  {opt.icon}
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top">{opt.label}</TooltipContent>
            </Tooltip>
          ))}
        </div>
      </div>

      {/* Theme toggle */}
      <div className="px-2">
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">Theme</p>
        <div className="flex gap-1">
          {themeOptions.map((opt) => (
            <Tooltip key={opt.value}>
              <TooltipTrigger asChild>
                <Button
                  size="icon"
                  variant={theme === opt.value ? 'secondary' : 'ghost'}
                  className="h-7 w-7"
                  onClick={() => setTheme(opt.value)}
                  aria-label={`${opt.label} theme`}
                >
                  {opt.icon}
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top">{opt.label}</TooltipContent>
            </Tooltip>
          ))}
        </div>
      </div>

      <CreateProjectDialog open={createOpen} onOpenChange={setCreateOpen} />
    </aside>
  )
}
