import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { WeeklyPlan, DayOfWeek, DayPlan, ExerciseIntensity } from '@/types'

const DEFAULT_DAY_PLAN: DayPlan = {
  menuTemplateId: null,
  intensity: 'medium',
  location: 'home',
  notificationTime: null,
  exerciseOverrides: {},
}

const DEFAULT_WEEKLY_PLAN: WeeklyPlan = {
  mon: { ...DEFAULT_DAY_PLAN },
  tue: { ...DEFAULT_DAY_PLAN },
  wed: { ...DEFAULT_DAY_PLAN },
  thu: { ...DEFAULT_DAY_PLAN },
  fri: { ...DEFAULT_DAY_PLAN },
  sat: { ...DEFAULT_DAY_PLAN },
  sun: { ...DEFAULT_DAY_PLAN },
}

interface MenuStoreState {
  weeklyPlan: WeeklyPlan
  setDayPlan: (day: DayOfWeek, plan: DayPlan) => void
  setExerciseOverride: (day: DayOfWeek, exerciseId: string, intensity: ExerciseIntensity) => void
  clearExerciseOverride: (day: DayOfWeek, exerciseId: string) => void
}

export const useMenuStore = create<MenuStoreState>()(
  persist(
    (set) => ({
      weeklyPlan: DEFAULT_WEEKLY_PLAN,
      setDayPlan: (day, plan) =>
        set(s => ({ weeklyPlan: { ...s.weeklyPlan, [day]: plan } })),
      setExerciseOverride: (day, exerciseId, intensity) =>
        set(s => ({
          weeklyPlan: {
            ...s.weeklyPlan,
            [day]: {
              ...s.weeklyPlan[day],
              exerciseOverrides: { ...s.weeklyPlan[day].exerciseOverrides, [exerciseId]: intensity },
            },
          },
        })),
      clearExerciseOverride: (day, exerciseId) =>
        set(s => {
          const overrides = { ...s.weeklyPlan[day].exerciseOverrides }
          delete overrides[exerciseId]
          return { weeklyPlan: { ...s.weeklyPlan, [day]: { ...s.weeklyPlan[day], exerciseOverrides: overrides } } }
        }),
    }),
    { name: 'menu-store' }
  )
)
