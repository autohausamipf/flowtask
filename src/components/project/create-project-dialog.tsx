// Dialog to create a new project with name, color, and emoji icon

import { useState } from 'react'
import { nanoid } from 'nanoid'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { db } from '@/db/schema'
import { cn } from '@/lib/utils'

interface CreateProjectDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const PRESET_COLORS = [
  '#6366f1', // indigo
  '#ec4899', // pink
  '#f59e0b', // amber
  '#10b981', // emerald
  '#3b82f6', // blue
  '#ef4444', // red
]

const PRESET_ICONS = ['📁', '🚀', '💡', '🎯', '🔥', '⭐']

export function CreateProjectDialog({ open, onOpenChange }: CreateProjectDialogProps) {
  const [name, setName] = useState('')
  const [color, setColor] = useState(PRESET_COLORS[0])
  const [icon, setIcon] = useState(PRESET_ICONS[0])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const reset = () => {
    setName('')
    setColor(PRESET_COLORS[0])
    setIcon(PRESET_ICONS[0])
    setError('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      setError('Project name is required')
      return
    }
    setLoading(true)
    try {
      const count = await db.projects.count()
      await db.projects.add({
        id: nanoid(),
        name: trimmed,
        color,
        icon,
        sortOrder: count * 1000,
        createdAt: new Date(),
      })
      reset()
      onOpenChange(false)
    } catch {
      setError('Failed to create project. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) reset(); onOpenChange(v) }}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>New Project</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Preview */}
          <div className="flex items-center gap-2 py-1">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-md text-lg"
              style={{ backgroundColor: `${color}20` }}
            >
              {icon}
            </span>
            <span className="text-sm font-medium text-foreground truncate">
              {name || 'Project name'}
            </span>
          </div>

          {/* Name */}
          <div className="flex flex-col gap-1">
            <Input
              placeholder="Project name"
              value={name}
              onChange={(e) => { setName(e.target.value); setError('') }}
              maxLength={60}
              autoFocus
            />
            {error && <p className="text-xs text-destructive">{error}</p>}
          </div>

          {/* Color picker */}
          <div>
            <p className="text-xs text-muted-foreground mb-2">Color</p>
            <div className="flex gap-2">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={cn(
                    'h-6 w-6 rounded-full transition-transform hover:scale-110',
                    color === c && 'ring-2 ring-offset-2 ring-ring scale-110'
                  )}
                  style={{ backgroundColor: c }}
                  aria-label={`Color ${c}`}
                />
              ))}
            </div>
          </div>

          {/* Icon picker */}
          <div>
            <p className="text-xs text-muted-foreground mb-2">Icon</p>
            <div className="flex gap-2">
              {PRESET_ICONS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setIcon(em)}
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-md text-lg transition-colors',
                    'hover:bg-accent',
                    icon === em && 'bg-accent ring-2 ring-ring'
                  )}
                  aria-label={`Icon ${em}`}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Creating...' : 'Create'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
