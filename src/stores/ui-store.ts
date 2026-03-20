// UI state store — theme, view mode, sidebar, focus mode
// Persisted to localStorage via Zustand persist middleware

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Theme, ViewMode } from '@/lib/types'

interface UIStore {
  theme: Theme
  viewMode: ViewMode
  sidebarOpen: boolean
  focusMode: boolean
  commandPaletteOpen: boolean
  editingTaskId: string | null

  setTheme: (theme: Theme) => void
  setViewMode: (mode: ViewMode) => void
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
  setFocusMode: (enabled: boolean) => void
  setCommandPaletteOpen: (open: boolean) => void
  setEditingTaskId: (id: string | null) => void
}

export const useUIStore = create<UIStore>()(
  persist(
    (set) => ({
      theme: 'system',
      viewMode: 'list',
      sidebarOpen: true,
      focusMode: false,
      commandPaletteOpen: false,
      editingTaskId: null,

      setTheme: (theme) => set({ theme }),
      setViewMode: (viewMode) => set({ viewMode }),
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
      setFocusMode: (focusMode) => set({ focusMode }),
      setCommandPaletteOpen: (commandPaletteOpen) => set({ commandPaletteOpen }),
      setEditingTaskId: (editingTaskId) => set({ editingTaskId }),
    }),
    {
      name: 'flowtask-ui',
      // Only persist theme + viewMode; transient UI state resets on reload
      partialize: (state) => ({ theme: state.theme, viewMode: state.viewMode }),
    }
  )
)
