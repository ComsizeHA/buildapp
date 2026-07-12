import { useState, useEffect, useRef } from 'react'
import { format, startOfWeek, addDays } from 'date-fns'
import { ja } from 'date-fns/locale'
import { Link } from 'react-router-dom'
import { useToday } from '@/hooks/useToday'
import { useStreak } from '@/hooks/useStreak'
import { useMenuStore } from '@/stores/menuStore'
import { useWorkoutStore } from '@/stores/workoutStore'
import { ExerciseButton } from '@/components/ExerciseButton'
import { ProgressBar } from '@/components/ProgressBar'
import { IntensityToggle } from '@/components/IntensityToggle'
import { LocationToggle } from '@/components/LocationToggle'
import { DAY_MAP } from '@/utils/dateUtils'
import type { ExerciseIntensity } from '@/types'

export function TodayPage() {
  const [showCelebration, setShowCelebration] = useState(false)
  const [activeExerciseId, setActiveExerciseId] = useState<string | null>(null)
  const { dayPlan, template, resolvedExercises, completedIds, totalCalories, estimatedCalories, isAllCompleted, toggle } = useToday()
  const prevIsAllCompleted = useRef(false)
  const { currentStreak } = useStreak()

  useEffect(() => {
    if (isAllCompleted && !prevIsAllCompleted.current && resolvedExercises.length > 0) {
      setShowCelebration(true)
    }
    prevIsAllCompleted.current = isAllCompleted
  }, [isAllCompleted, resolvedExercises.length])

  const { setDayPlan } = useMenuStore()
  const logs = useWorkoutStore(s => s.logs)
  const dayKey = DAY_MAP[new Date().getDay()]

  const dateLabel = format(new Date(), 'yyyy年M月d日(E)', { locale: ja })

  // Calculate this-week achieved days (Mon–Sun of current week)
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 })
  const today = format(new Date(), 'yyyy-MM-dd')
  let weekAchievedCount = 0
  for (let i = 0; i < 7; i++) {
    const d = format(addDays(weekStart, i), 'yyyy-MM-dd')
    if (d > today) break
    if ((logs[d]?.completedExerciseIds.length ?? 0) > 0) weekAchievedCount++
  }

  const handleToggle = (id: string) => {
    const wasCompleted = completedIds.includes(id)
    if (!wasCompleted) {
      setActiveExerciseId(id)
    }
    toggle(id)
  }

  const updateIntensity = (v: ExerciseIntensity) => {
    setDayPlan(dayKey, { ...dayPlan, intensity: v })
  }

  const updateLocation = (v: 'home' | 'outdoor') => {
    setDayPlan(dayKey, { ...dayPlan, location: v })
  }

  if (!template) {
    return (
      <div className="p-4 text-center mt-20">
        <p className="text-gray-500 text-lg">今日は休息日です 😴</p>
        <div className="mt-4">
          <Link
            to="/menu"
            className="inline-block bg-brand text-white rounded-xl px-6 py-3 font-bold"
          >
            メニューを追加
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white px-4 py-3 flex justify-between items-center border-b border-gray-100">
        <div>
          <p className="text-xs text-gray-400">{dateLabel}</p>
          <h1 className="font-bold text-lg text-dark">{template.name}</h1>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-400">推定</p>
          <p className="font-bold text-sm text-brand">{estimatedCalories} kcal / {template.estimatedMinutes}分</p>
        </div>
      </div>

      {/* Toggles */}
      <div className="bg-white px-4 pt-2 pb-3 flex gap-2 border-b border-gray-100">
        <div className="flex-1">
          <LocationToggle value={dayPlan.location} onChange={updateLocation} />
        </div>
        <div className="flex-1">
          <IntensityToggle value={dayPlan.intensity} onChange={updateIntensity} />
        </div>
      </div>

      {/* Progress */}
      <div className="bg-white px-4 py-2 border-b border-gray-100">
        <ProgressBar completed={completedIds.length} total={resolvedExercises.length} />
      </div>

      {/* Exercise list */}
      <div className="p-3 flex flex-col gap-2">
        {resolvedExercises.map(ex => (
          <ExerciseButton
            key={ex.baseId}
            exercise={ex}
            isCompleted={completedIds.includes(ex.baseId)}
            isActive={activeExerciseId === ex.baseId && !completedIds.includes(ex.baseId)}
            onToggle={handleToggle}
          />
        ))}
      </div>

      {/* Calories earned */}
      {completedIds.length > 0 && (
        <div className="mx-3 mb-3 bg-white rounded-xl p-3 text-center text-sm text-gray-500">
          現在の消費カロリー: <span className="font-bold text-brand">{totalCalories} kcal</span>
        </div>
      )}

      {/* Streak banner */}
      <div className="mx-3 mb-3 bg-gradient-to-r from-dark to-gray-800 rounded-xl px-4 py-3 flex justify-between items-center text-white">
        <span>🔥 <strong>{currentStreak}日</strong> 連続達成中</span>
        <span className="text-sm font-semibold text-orange-300">今週 {weekAchievedCount}日達成</span>
      </div>

      {/* Forgiveness message */}
      <div className="mx-3 mb-4 bg-white rounded-xl p-3 text-center text-xs text-gray-400">
        できなかった日があっても大丈夫。また明日から再スタートできます 💪
      </div>

      {/* Celebration overlay */}
      {showCelebration && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={() => setShowCelebration(false)}
        >
          <div className="bg-gradient-to-br from-brand to-orange-300 rounded-2xl p-8 mx-6 text-white text-center shadow-2xl">
            <div className="text-5xl mb-3">🎉</div>
            <h2 className="text-xl font-black mb-1">今日のメニュー完了！</h2>
            <p className="text-sm opacity-90">消費カロリー: {estimatedCalories} kcal</p>
            {currentStreak > 0 && <p className="text-sm opacity-90">🔥 {currentStreak}日達成！</p>}
            <button
              onClick={() => setShowCelebration(false)}
              className="mt-4 bg-white text-brand font-bold px-6 py-2 rounded-xl"
            >
              閉じる
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
