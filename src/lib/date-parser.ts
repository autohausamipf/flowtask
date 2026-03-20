// Natural language date + priority (!1-!4) + tag (#tag) parser
// Extracted from task-input.tsx for independent testability

import * as chrono from 'chrono-node'
import { PRIORITY_CONFIG } from '@/lib/constants'
import type { TaskPriority } from '@/lib/types'

export interface ParsedHint {
  title: string
  dueDate: Date | null
  priority: TaskPriority | null
  tags: string[]
}

/** Extract !1–!4 priority marker and #tag tokens, strip them from the raw string */
export function parseInput(raw: string): ParsedHint {
  let text = raw

  // Extract priority: !1 !2 !3 !4
  let priority: TaskPriority | null = null
  text = text.replace(/!([1-4])\b/g, (_, n) => {
    priority = parseInt(n, 10) as TaskPriority
    return ''
  })

  // Extract #tags
  const tags: string[] = []
  text = text.replace(/#(\w+)/g, (_, tag) => {
    tags.push(tag.toLowerCase())
    return ''
  })

  // Parse date from remaining text
  const cleaned = text.replace(/\s+/g, ' ').trim()
  const parsed = chrono.parse(cleaned)
  const dueDate = parsed[0]?.date() ?? null
  let title = cleaned
  if (parsed[0]) {
    title =
      cleaned.slice(0, parsed[0].index).trim() +
      ' ' +
      cleaned.slice(parsed[0].index + parsed[0].text.length).trim()
    title = title.trim()
  }

  return { title: title || cleaned, dueDate, priority, tags }
}

/** Human-readable preview string shown below input */
export function buildHint(hint: ParsedHint): string {
  const parts: string[] = []
  if (hint.dueDate) parts.push(`Due: ${hint.dueDate.toLocaleDateString()}`)
  if (hint.priority) parts.push(`Priority: ${PRIORITY_CONFIG[hint.priority].label}`)
  if (hint.tags.length > 0) parts.push(`Tags: ${hint.tags.join(', ')}`)
  return parts.length > 0 ? `\u2192 ${parts.join(', ')}` : ''
}
