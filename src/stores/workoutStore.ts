import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { WorkoutLog, DayLog } from '@/types'

interface WorkoutStoreState {
  logs: WorkoutLog
  toggleExercise: (date: string, exerciseId: string, menuTemplateId: string) => void
  getLog: (date: string) => DayLog | undefined
  setDayCalories: (date: string, calories: number) => void
  markAllCompleted: (date: string, completedAt: string) => void
}

export const useWorkoutStore = create<WorkoutStoreState>()(
  persist(
    (set, get) => ({
      logs: {},
      getLog: (date) => get().logs[date],
      toggleExercise: (date, exerciseId, menuTemplateId) =>
        set(s => {
          const existing = s.logs[date]
          const ids = existing?.completedExerciseIds ?? []
          const isCompleted = ids.includes(exerciseId)
          const newIds = isCompleted ? ids.filter(id => id !== exerciseId) : [...ids, exerciseId]
          return {
            logs: {
              ...s.logs,
              [date]: {
                date,
                menuTemplateId,
                completedExerciseIds: newIds,
                totalCalories: existing?.totalCalories ?? 0,
                completedAt: existing?.completedAt ?? null,
              },
            },
          }
        }),
      setDayCalories: (date, calories) =>
        set(s => {
          const existing = s.logs[date]
          if (!existing) return s
          return { logs: { ...s.logs, [date]: { ...existing, totalCalories: calories } } }
        }),
      markAllCompleted: (date, completedAt) =>
        set(s => {
          const existing = s.logs[date]
          if (!existing) return s
          return { logs: { ...s.logs, [date]: { ...existing, completedAt } } }
        }),
    }),
    { name: 'workout-store' }
  )
)
