// New task input — natural language date + priority (!1-!4) + tag (#tag) parsing

import { useState, useRef, useEffect, type KeyboardEvent } from 'react'
import { Plus } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useTaskStore } from '@/stores/task-store'
import { useTaskInputFocus } from '@/hooks/use-task-input-focus'
import { parseInput, buildHint } from '@/lib/date-parser'
import { cn } from '@/lib/utils'

interface TaskInputProps {
  projectId?: string
  onAdd?: (id: string) => void
  className?: string
  autoFocus?: boolean
}

export function TaskInput({ projectId, onAdd, className, autoFocus }: TaskInputProps) {
  const [value, setValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const { addTask } = useTaskStore()
  const { registerRef } = useTaskInputFocus()

  // Register this input ref so global 'n' shortcut can focus it
  useEffect(() => {
    registerRef(inputRef)
  }, [registerRef])

  const hint = value.trim() ? parseInput(value) : null
  const hintText = hint ? buildHint(hint) : ''

  const handleSubmit = async () => {
    const trimmed = value.trim()
    if (!trimmed) return

    setIsLoading(true)
    try {
      const { title, dueDate, priority, tags } = parseInput(trimmed)
      const id = await addTask({
        title: title || trimmed,
        dueDate,
        priority: priority ?? 3,
        tags,
        projectId: projectId ?? null,
      })
      setValue('')
      onAdd?.(id)
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleSubmit()
    }
    if (e.key === 'Escape') {
      setValue('')
      inputRef.current?.blur()
    }
  }

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <div className="flex gap-2 items-center">
        <Input
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder='Add task… (try "meeting tomorrow !1 #work")'
          autoFocus={autoFocus}
          disabled={isLoading}
          className="flex-1 border-dashed focus:border-solid"
        />
        <Button
          size="icon"
          variant="ghost"
          onClick={handleSubmit}
          disabled={!value.trim() || isLoading}
          aria-label="Add task"
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {/* Preview hint — animated appearance */}
      <AnimatePresence>
        {hintText && (
          <motion.p
            key={hintText}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="text-xs text-muted-foreground pl-1"
          >
            {hintText}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}
