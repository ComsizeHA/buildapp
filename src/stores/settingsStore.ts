import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AppSettings } from '@/types'

interface SettingsStoreState extends AppSettings {
  update: (partial: Partial<AppSettings>) => void
}

export const useSettingsStore = create<SettingsStoreState>()(
  persist(
    (set) => ({
      defaultLocation: 'home',
      defaultIntensity: 'medium',
      streakThreshold: 0.5,
      goal: 'strength' as const,
      update: (partial) => set(s => ({ ...s, ...partial })),
    }),
    { name: 'settings-store' }
  )
)
