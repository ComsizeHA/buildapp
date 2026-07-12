import { useEffect } from 'react'
import { format, subDays } from 'date-fns'
import { useWorkoutStore } from '@/stores/workoutStore'
import { useAchievementStore } from '@/stores/achievementStore'
import { useMenuStore } from '@/stores/menuStore'
import { useStreak } from './useStreak'
import { DAY_MAP } from '@/utils/dateUtils'

export function useAchievements() {
  const logs = useWorkoutStore(s => s.logs)
  const { unlockBadge, badges, longestStreak } = useAchievementStore()
  const { currentStreak } = useStreak()
  const weeklyPlan = useMenuStore(s => s.weeklyPlan)

  useEffect(() => {
    if (currentStreak >= 3)  unlockBadge('streak-3')
    if (currentStreak >= 7)  unlockBadge('streak-7')
    if (currentStreak >= 14) unlockBadge('streak-14')

    const totalDays = Object.values(logs).filter(l => l.completedExerciseIds.length > 0).length
    if (totalDays >= 30) unlockBadge('total-30')

    const perfectCount = Object.values(logs).filter(l => l.completedAt !== null).length
    if (perfectCount >= 10) unlockBadge('perfect-10')

    const today = format(new Date(), 'yyyy-MM-dd')
    const todayLog = logs[today]

    if (todayLog && todayLog.completedExerciseIds.length > 0) {
      const d1 = format(subDays(new Date(), 1), 'yyyy-MM-dd')
      const d2 = format(subDays(new Date(), 2), 'yyyy-MM-dd')
      const d3 = format(subDays(new Date(), 3), 'yyyy-MM-dd')
      const hasNoActivity = (d: string) => {
        const log = logs[d]
        return !log || log.completedExerciseIds.length === 0
      }
      if (hasNoActivity(d1) && hasNoActivity(d2) && hasNoActivity(d3)) unlockBadge('comeback')

      // Hard-mode badge: today has a 'hard' exercise override and has completed exercises
      const dayKey = DAY_MAP[new Date().getDay()]
      const dayPlan = weeklyPlan[dayKey]
      const hasHardOverride = Object.values(dayPlan.exerciseOverrides).some(v => v === 'hard')
      if (hasHardOverride) unlockBadge('hard-mode')

      // Early-bird badge: today's workout fully completed before 07:00
      if (todayLog.completedAt) {
        const completedHour = new Date(todayLog.completedAt).getHours()
        if (completedHour < 7) unlockBadge('early-bird')
      }
    }
  }, [logs, currentStreak, weeklyPlan])

  return { badges, currentStreak, longestStreak }
}
