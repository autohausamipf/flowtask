// Tag chips with add/remove — uses Command popover for search + create

import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { useTaskStore } from '@/stores/task-store'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/db/schema'
import { cn } from '@/lib/utils'

interface TagBadgesProps {
  taskId: string
  tags: string[]
}

// Deterministic color from tag string (hue rotation)
function tagColor(tag: string): string {
  let hash = 0
  for (let i = 0; i < tag.length; i++) hash = tag.charCodeAt(i) + ((hash << 5) - hash)
  const hue = Math.abs(hash) % 360
  return `hsl(${hue}, 60%, 45%)`
}

function sanitizeTag(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '')
    .slice(0, 30)
}

export function TagBadges({ taskId, tags }: TagBadgesProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const { updateTask } = useTaskStore()

  const sanitized = sanitizeTag(search)

  // Collect all unique tags across tasks, filter out current task's tags and search
  const filteredTags = useLiveQuery(async () => {
    const tasks = await db.tasks.toArray()
    const set = new Set<string>()
    tasks.forEach((t) => t.tags.forEach((tag) => set.add(tag)))
    return [...set]
      .sort()
      .filter((t) => !tags.includes(t) && (sanitized === '' || t.includes(sanitized)))
  }, [tags, sanitized]) ?? []

  const addTag = async (tag: string) => {
    const clean = sanitizeTag(tag)
    if (!clean || tags.includes(clean)) return
    await updateTask(taskId, { tags: [...tags, clean] })
    setSearch('')
    setOpen(false)
  }

  const removeTag = async (tag: string, e: React.MouseEvent) => {
    e.stopPropagation()
    await updateTask(taskId, { tags: tags.filter((t) => t !== tag) })
  }

  return (
    <div className="flex items-center gap-1 flex-wrap" onClick={(e) => e.stopPropagation()}>
      {tags.map((tag) => (
        <span
          key={tag}
          className="flex items-center gap-0.5 rounded px-1.5 py-0.5 text-xs font-medium text-white shrink-0"
          style={{ backgroundColor: tagColor(tag) }}
        >
          {tag}
          <button
            onClick={(e) => removeTag(tag, e)}
            className="hover:opacity-70 transition-opacity"
            aria-label={`Remove tag ${tag}`}
          >
            <X className="h-2.5 w-2.5" />
          </button>
        </span>
      ))}

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            className={cn(
              'flex items-center justify-center h-5 w-5 rounded border border-dashed border-border',
              'text-muted-foreground hover:text-foreground hover:border-foreground transition-colors',
              'opacity-0 group-hover:opacity-100 shrink-0'
            )}
            aria-label="Add tag"
          >
            <Plus className="h-3 w-3" />
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-48 p-0" align="start">
          <Command>
            <CommandInput
              placeholder="Search or create tag..."
              value={search}
              onValueChange={setSearch}
            />
            <CommandList>
              <CommandEmpty>
                {sanitized ? (
                  <button
                    className="w-full px-2 py-1.5 text-sm text-left hover:bg-accent"
                    onClick={() => addTag(sanitized)}
                  >
                    Create &ldquo;{sanitized}&rdquo;
                  </button>
                ) : (
                  <span className="text-muted-foreground">Type to search or create</span>
                )}
              </CommandEmpty>
              {filteredTags.length > 0 && (
                <CommandGroup heading="Existing tags">
                  {filteredTags.map((tag) => (
                    <CommandItem key={tag} onSelect={() => addTag(tag)}>
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: tagColor(tag) }}
                      />
                      {tag}
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  )
}
