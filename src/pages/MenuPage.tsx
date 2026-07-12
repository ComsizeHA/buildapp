import { useState } from 'react'
import { useMenuStore } from '@/stores/menuStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { getTemplateById } from '@/data/presets'
import { MenuSelectSheet } from '@/components/MenuSelectSheet'
import { IntensityToggle } from '@/components/IntensityToggle'
import { LocationToggle } from '@/components/LocationToggle'
import { requestNotificationPermission } from '@/hooks/useNotification'
import type { DayOfWeek, MenuTemplate, Goal, ExerciseIntensity } from '@/types'

const DAYS: { key: DayOfWeek; label: string }[] = [
  { key: 'mon', label: '月' }, { key: 'tue', label: '火' },
  { key: 'wed', label: '水' }, { key: 'thu', label: '木' },
  { key: 'fri', label: '金' }, { key: 'sat', label: '土' },
  { key: 'sun', label: '日' },
]

export function MenuPage() {
  const [editingDay, setEditingDay] = useState<DayOfWeek | null>(null)
  const { weeklyPlan, setDayPlan, setExerciseOverride, clearExerciseOverride } = useMenuStore()
  const { goal, defaultLocation, update } = useSettingsStore()

  const handleSelect = (template: MenuTemplate | null) => {
    if (!editingDay) return
    setDayPlan(editingDay, { ...weeklyPlan[editingDay], menuTemplateId: template?.id ?? null })
    setEditingDay(null)
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-white px-4 py-3 border-b border-gray-100">
        <h1 className="font-bold text-lg text-dark">週間メニュー</h1>
        {typeof Notification !== 'undefined' && Notification.permission !== 'granted' && (
          <button
            onClick={requestNotificationPermission}
            className="mt-2 text-xs text-brand bg-orange-50 px-3 py-1.5 rounded-lg w-full text-left"
          >
            🔔 通知を許可してリマインドを受け取る
          </button>
        )}

        {/* Goal toggle */}
        <div className="mt-3">
          <p className="text-xs text-gray-400 mb-1">目標</p>
          <div className="flex bg-gray-100 rounded-lg p-0.5">
            {(['strength', 'fat_loss'] as Goal[]).map(g => (
              <button
                key={g}
                onClick={() => update({ goal: g })}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors
                  ${goal === g ? 'bg-brand text-white' : 'text-gray-500'}`}
              >
                {g === 'strength' ? '💪 筋力アップ' : '🔥 脂肪燃焼'}
              </button>
            ))}
          </div>
        </div>

        {/* Default location toggle */}
        <div className="mt-2">
          <p className="text-xs text-gray-400 mb-1">デフォルト場所</p>
          <LocationToggle
            value={defaultLocation}
            onChange={v => update({ defaultLocation: v })}
          />
        </div>
      </div>

      <div className="p-3 flex flex-col gap-2">
        {DAYS.map(({ key, label }) => {
          const plan = weeklyPlan[key]
          const template = plan.menuTemplateId ? getTemplateById(plan.menuTemplateId) : undefined
          return (
            <div key={key} className="bg-white rounded-xl overflow-hidden">
              <button
                onClick={() => setEditingDay(key)}
                className={`w-full px-4 py-3 flex items-center gap-3 text-left border-l-4 transition ${template ? 'border-brand' : 'border-gray-200'}`}
              >
                <span className="w-6 text-xs text-gray-400 shrink-0">{label}</span>
                <div className="flex-1 min-w-0">
                  {template ? (
                    <>
                      <p className="font-semibold text-sm text-dark">{template.name}</p>
                      <p className="text-xs text-gray-400">{template.exercises.length}種目 · 約{template.estimatedMinutes}分 · {template.exercises.reduce((s, e) => s + e.calorieEstimate, 0)}kcal</p>
                    </>
                  ) : (
                    <p className="text-sm text-gray-300">休息日 — タップして変更</p>
                  )}
                </div>
                {template && (
                  <span className="text-xs bg-orange-50 text-brand px-2 py-0.5 rounded">
                    {plan.intensity === 'light' ? '弱' : plan.intensity === 'medium' ? '中' : '強'}
                  </span>
                )}
              </button>
              {template && (
                <div className="px-4 pb-3 border-t border-gray-50">
                  <div className="flex gap-3 mt-2">
                    <div className="flex-1">
                      <p className="text-xs text-gray-400 mb-1">強度</p>
                      <IntensityToggle value={plan.intensity} onChange={v => setDayPlan(key, { ...plan, intensity: v })} />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-gray-400 mb-1">⏰ 通知 (任意)</p>
                      <input
                        type="time"
                        value={plan.notificationTime ?? ''}
                        onChange={e => setDayPlan(key, { ...plan, notificationTime: e.target.value || null })}
                        className="w-full text-sm border border-gray-200 rounded-lg px-2 py-1.5 text-gray-700 focus:outline-none focus:border-brand"
                      />
                    </div>
                  </div>

                  {/* Per-exercise intensity overrides */}
                  <div className="mt-3">
                    <p className="text-xs text-gray-400 mb-2">種目ごとの強度調整</p>
                    <div className="flex flex-col gap-1.5">
                      {template.exercises.map(ex => {
                        const override = plan.exerciseOverrides[ex.id] as ExerciseIntensity | undefined
                        const effective: ExerciseIntensity = override ?? plan.intensity
                        return (
                          <div key={ex.id} className="flex items-center gap-2">
                            <span className="flex-1 text-xs text-gray-700 truncate">{ex.name}</span>
                            <span className="text-xs text-gray-400 w-6 text-center">
                              {effective === 'light' ? '弱' : effective === 'medium' ? '中' : '強'}
                            </span>
                            <button
                              onClick={() => {
                                if (effective !== 'light') {
                                  const next: ExerciseIntensity = effective === 'hard' ? 'medium' : 'light'
                                  if (next === plan.intensity) {
                                    clearExerciseOverride(key, ex.id)
                                  } else {
                                    setExerciseOverride(key, ex.id, next)
                                  }
                                }
                              }}
                              disabled={effective === 'light'}
                              className={`text-xs px-2 py-1 rounded border transition-colors
                                ${effective === 'light'
                                  ? 'border-gray-200 text-gray-300 cursor-not-allowed'
                                  : 'border-blue-300 text-blue-500 hover:bg-blue-50'
                                }`}
                            >
                              ↑弱
                            </button>
                            <button
                              onClick={() => {
                                if (effective !== 'hard') {
                                  const next: ExerciseIntensity = effective === 'light' ? 'medium' : 'hard'
                                  if (next === plan.intensity) {
                                    clearExerciseOverride(key, ex.id)
                                  } else {
                                    setExerciseOverride(key, ex.id, next)
                                  }
                                }
                              }}
                              disabled={effective === 'hard'}
                              className={`text-xs px-2 py-1 rounded border transition-colors
                                ${effective === 'hard'
                                  ? 'border-gray-200 text-gray-300 cursor-not-allowed'
                                  : 'border-orange-300 text-orange-500 hover:bg-orange-50'
                                }`}
                            >
                              ↓強
                            </button>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
      {editingDay && (
        <MenuSelectSheet
          dayLabel={DAYS.find(d => d.key === editingDay)?.label ?? ''}
          onSelect={handleSelect}
          onClose={() => setEditingDay(null)}
        />
      )}
    </div>
  )
}
