import { format, subDays, startOfWeek, addDays } from 'date-fns'
import { useAchievements } from '@/hooks/useAchievements'
import { useWorkoutStore } from '@/stores/workoutStore'
import { useAchievementStore } from '@/stores/achievementStore'
import { BadgeGrid } from '@/components/BadgeGrid'
import { WeeklyBar } from '@/components/WeeklyBar'

const JA_DAY = ['日', '月', '火', '水', '木', '金', '土']

export function AchievementsPage() {
  const { badges, currentStreak, longestStreak } = useAchievements()
  const logs = useWorkoutStore(s => s.logs)
  const { totalCompletedDays, totalCalories } = useAchievementStore()

  const today = format(new Date(), 'yyyy-MM-dd')
  const thisMonth = today.slice(0, 7)
  const monthDays = Object.keys(logs).filter(d => d.startsWith(thisMonth) && d <= today)
  const monthAchieved = monthDays.filter(d => logs[d].completedExerciseIds.length > 0).length
  const monthRate = monthDays.length > 0 ? Math.round((monthAchieved / monthDays.length) * 100) : 0

  // Last 7 days mini-calendar
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = subDays(new Date(), 6 - i)
    const dateStr = format(d, 'yyyy-MM-dd')
    const log = logs[dateStr]
    const label = JA_DAY[d.getDay()]
    let status: 'full' | 'partial' | 'none'
    if (log?.completedAt) status = 'full'
    else if ((log?.completedExerciseIds.length ?? 0) > 0) status = 'partial'
    else status = 'none'
    return { dateStr, label, status }
  })

  // Weekly stats: this week (Mon–Sun) and last week
  const thisWeekStart = startOfWeek(new Date(), { weekStartsOn: 1 })
  const lastWeekStart = startOfWeek(subDays(new Date(), 7), { weekStartsOn: 1 })
  const twoWeeksAgoStart = startOfWeek(subDays(new Date(), 14), { weekStartsOn: 1 })

  function countWeekAchieved(weekStart: Date): number {
    let count = 0
    for (let i = 0; i < 7; i++) {
      const d = format(addDays(weekStart, i), 'yyyy-MM-dd')
      if (d > today) break
      if ((logs[d]?.completedExerciseIds.length ?? 0) > 0) count++
    }
    return count
  }

  function weekTotalKcal(weekStart: Date): number {
    let kcal = 0
    for (let i = 0; i < 7; i++) {
      const d = format(addDays(weekStart, i), 'yyyy-MM-dd')
      if (d > today) break
      kcal += logs[d]?.totalCalories ?? 0
    }
    return kcal
  }

  function weekFullCompletionRate(weekStart: Date): number {
    let fullDays = 0
    let pastDays = 0
    for (let i = 0; i < 7; i++) {
      const d = format(addDays(weekStart, i), 'yyyy-MM-dd')
      if (d > today) break
      pastDays++
      if (logs[d]?.completedAt) fullDays++
    }
    return pastDays > 0 ? Math.round((fullDays / pastDays) * 100) : 0
  }

  const thisWeekCount = countWeekAchieved(thisWeekStart)
  const lastWeekCount = countWeekAchieved(lastWeekStart)
  const twoWeeksAgoCount = countWeekAchieved(twoWeeksAgoStart)
  const weekDiff = thisWeekCount - lastWeekCount
  const prevWeekDiff = lastWeekCount - twoWeeksAgoCount

  // Adaptive motivational message (based on last week vs two weeks ago for the "last week" section)
  let adaptiveTitle: string
  let adaptiveBody: string
  if (weekDiff > 0) {
    adaptiveTitle = `先週より${weekDiff}日多く達成！🎉`
    adaptiveBody = 'この調子で続けよう！'
  } else if (weekDiff === 0) {
    adaptiveTitle = '先週と同じペースを維持！'
    adaptiveBody = '安定して続けているのは素晴らしいことです。'
  } else {
    adaptiveTitle = '今週は少し休み気味でも大丈夫。'
    adaptiveBody = 'また来週リセットして始めよう 💪'
  }

  return (
    <div className="min-h-screen bg-gray-100 pb-6">
      {/* Streak hero */}
      <div className="bg-dark px-4 py-6 text-center">
        <div className="text-5xl mb-2">🔥</div>
        <p className="text-3xl font-black text-white">{currentStreak}日連続達成中</p>
        <p className="text-sm text-gray-400 mt-1">最長記録: {longestStreak}日</p>

        {/* 7-day mini calendar */}
        <div className="flex justify-center gap-2 mt-4">
          {last7Days.map(({ dateStr, label, status }) => (
            <div key={dateStr} className="flex flex-col items-center gap-1">
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold
                  ${status === 'full'
                    ? 'bg-brand text-white'
                    : status === 'partial'
                      ? 'bg-amber-400 text-white'
                      : 'bg-dark/20 border border-dashed border-gray-600 text-gray-500'
                  }`}
              >
                {label}
              </div>
              <span className="text-xs text-gray-500">{new Date(dateStr + 'T00:00:00').getDate()}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white flex justify-around py-4 border-b border-gray-100">
        <div className="text-center"><p className="text-xl font-black text-brand">{totalCompletedDays}</p><p className="text-xs text-gray-400">総達成日</p></div>
        <div className="text-center"><p className="text-xl font-black text-dark">{totalCalories.toLocaleString()}</p><p className="text-xs text-gray-400">総消費kcal</p></div>
        <div className="text-center"><p className="text-xl font-black text-green-500">{monthRate}%</p><p className="text-xs text-gray-400">今月達成率</p></div>
      </div>

      <div className="bg-white mt-2 p-4">
        <h2 className="font-bold text-sm text-dark mb-4">獲得バッジ</h2>
        <BadgeGrid badges={badges} />
        <p className="text-center text-xs text-gray-300 mt-4">灰色バッジはまだ未解放</p>
      </div>

      <div className="bg-white mt-2 p-4">
        <h2 className="font-bold text-sm text-dark mb-4">先週の振り返り</h2>
        <WeeklyBar logs={logs} />
        <div className="flex gap-3 mt-3 text-xs">
          <span><span className="inline-block w-2.5 h-2.5 rounded-sm bg-brand mr-1"/>全完了</span>
          <span><span className="inline-block w-2.5 h-2.5 rounded-sm bg-amber mr-1"/>一部完了</span>
          <span><span className="inline-block w-2.5 h-2.5 rounded-sm bg-gray-200 mr-1"/>スキップ</span>
        </div>

        {/* Weekly stat grid */}
        <div className="grid grid-cols-2 gap-2 mt-4">
          <div className="bg-gray-50 rounded-xl p-3 text-center">
            <p className="text-lg font-black text-dark">{lastWeekCount}/7日</p>
            <p className="text-xs text-gray-400">達成日数</p>
          </div>
          <div className="bg-gray-50 rounded-xl p-3 text-center">
            <p className="text-lg font-black text-brand">{weekTotalKcal(lastWeekStart).toLocaleString()}</p>
            <p className="text-xs text-gray-400">消費kcal合計</p>
          </div>
          <div className="bg-gray-50 rounded-xl p-3 text-center">
            <p className="text-lg font-black text-green-500">{weekFullCompletionRate(lastWeekStart)}%</p>
            <p className="text-xs text-gray-400">全種完了率</p>
          </div>
          <div className="bg-gray-50 rounded-xl p-3 text-center">
            <p className={`text-lg font-black ${prevWeekDiff >= 0 ? 'text-brand' : 'text-gray-500'}`}>
              {prevWeekDiff >= 0 ? `+${prevWeekDiff}` : prevWeekDiff}日
            </p>
            <p className="text-xs text-gray-400">前週比</p>
          </div>
        </div>

        {/* Adaptive motivational message */}
        <div className="mt-4 bg-orange-50 border border-orange-100 rounded-xl p-3">
          <p className="font-bold text-sm text-brand">{adaptiveTitle}</p>
          <p className="text-xs text-gray-500 mt-1">{adaptiveBody}</p>
        </div>
      </div>
    </div>
  )
}
