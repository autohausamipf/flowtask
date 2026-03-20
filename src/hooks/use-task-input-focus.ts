// Context/ref pattern so keyboard shortcut 'n' can focus the task input from anywhere

import { createContext, useContext, useRef, useCallback, type RefObject } from 'react'

interface TaskInputFocusContextValue {
  registerRef: (ref: RefObject<HTMLInputElement | null>) => void
  focusInput: () => void
}

export const TaskInputFocusContext = createContext<TaskInputFocusContextValue>({
  registerRef: () => {},
  focusInput: () => {},
})

/** Returns focus helpers — call focusInput() to focus the task input from anywhere */
export function useTaskInputFocus() {
  return useContext(TaskInputFocusContext)
}

/** Creates the shared ref store for provider usage */
export function useTaskInputFocusProvider(): TaskInputFocusContextValue {
  const inputRef = useRef<HTMLInputElement | null>(null)

  const registerRef = useCallback((ref: RefObject<HTMLInputElement | null>) => {
    // Store the passed ref's current element whenever it changes
    Object.defineProperty(inputRef, 'current', {
      get: () => ref.current,
      configurable: true,
    })
  }, [])

  const focusInput = useCallback(() => {
    inputRef.current?.focus()
    inputRef.current?.select()
  }, [])

  return { registerRef, focusInput }
}
