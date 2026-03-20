// Root component — theme sync + app shell

import { useTheme } from '@/hooks/use-theme'
import { AppShell } from '@/components/layout/app-shell'

export function App() {
  // Applies dark/light class to <html> based on stored preference
  useTheme()

  return <AppShell />
}
