// Unit tests for parseInput — NL date + priority + tag extraction

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { parseInput } from '@/lib/date-parser'

describe('parseInput', () => {
  // Pin "today" so chrono-node date assertions are deterministic
  const FIXED_NOW = new Date('2025-06-15T10:00:00.000Z')

  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(FIXED_NOW)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('extracts dueDate = tomorrow from "meeting tomorrow"', () => {
    const result = parseInput('meeting tomorrow')
    expect(result.dueDate).not.toBeNull()

    const tomorrow = new Date(FIXED_NOW)
    tomorrow.setDate(tomorrow.getDate() + 1)

    expect(result.dueDate!.getDate()).toBe(tomorrow.getDate())
    expect(result.dueDate!.getMonth()).toBe(tomorrow.getMonth())
    expect(result.dueDate!.getFullYear()).toBe(tomorrow.getFullYear())
  })

  it('strips date text from title when date is extracted', () => {
    const result = parseInput('meeting tomorrow')
    expect(result.title.toLowerCase()).not.toContain('tomorrow')
    expect(result.title.toLowerCase()).toContain('meeting')
  })

  it('extracts priority=1 from "!1" marker', () => {
    const result = parseInput('urgent task !1')
    expect(result.priority).toBe(1)
    // marker should be stripped from title
    expect(result.title).not.toContain('!1')
  })

  it('extracts priority=4 from "!4" marker', () => {
    const result = parseInput('low priority item !4')
    expect(result.priority).toBe(4)
  })

  it('extracts tags from "#work #home"', () => {
    const result = parseInput('buy groceries #work #home')
    expect(result.tags).toContain('work')
    expect(result.tags).toContain('home')
    expect(result.tags).toHaveLength(2)
    // tags stripped from title
    expect(result.title).not.toContain('#work')
    expect(result.title).not.toContain('#home')
  })

  it('lowercases tag names', () => {
    const result = parseInput('task #MyTag #UPPER')
    expect(result.tags).toContain('mytag')
    expect(result.tags).toContain('upper')
  })

  it('returns no date/priority/tags for empty string', () => {
    const result = parseInput('')
    expect(result.dueDate).toBeNull()
    expect(result.priority).toBeNull()
    expect(result.tags).toHaveLength(0)
    expect(result.title).toBe('')
  })

  it('returns no date/priority/tags for plain text with no markers', () => {
    const result = parseInput('just a simple task')
    expect(result.dueDate).toBeNull()
    expect(result.priority).toBeNull()
    expect(result.tags).toHaveLength(0)
    expect(result.title).toBe('just a simple task')
  })

  it('handles combined priority + tag + date', () => {
    const result = parseInput('meeting tomorrow !2 #work')
    expect(result.priority).toBe(2)
    expect(result.tags).toContain('work')
    expect(result.dueDate).not.toBeNull()
  })
})
