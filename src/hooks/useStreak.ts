import { subDays, format } from 'date-fns'
import { useWorkoutStore } from '@/stores/workoutStore'
import { useAchievementStore } from '@/stores/achievementStore'
import type { WorkoutLog } from '@/types'

export function calcStreak(
  logs: WorkoutLog,
  today: string
): { current: number } {
  let current = 0
  let date = new Date(today + 'T00:00:00')

  while (true) {
    const key = format(date, 'yyyy-MM-dd')
    const log = logs[key]
    if (!log || log.completedExerciseIds.length === 0) break
    current++
    date = subDays(date, 1)
  }

  return { current }
}

export function useStreak() {
  const logs = useWorkoutStore(s => s.logs)
  const longestStreak = useAchievementStore(s => s.longestStreak)
  const today = format(new Date(), 'yyyy-MM-dd')
  const { current } = calcStreak(logs, today)
  const longest = Math.max(current, longestStreak)
  return { currentStreak: current, longestStreak: longest }
}
