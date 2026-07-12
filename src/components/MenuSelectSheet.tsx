import { useState } from 'react'
import { filterTemplates } from '@/data/presets'
import type { Goal, MenuTemplate } from '@/types'

type LocOption = 'home' | 'outdoor'

interface Props {
  dayLabel: string
  onSelect: (template: MenuTemplate | null) => void
  onClose: () => void
}

export function MenuSelectSheet({ dayLabel, onSelect, onClose }: Props) {
  const [goal, setGoal] = useState<Goal>('strength')
  const [loc, setLoc] = useState<LocOption>('home')
  const templates = filterTemplates(goal, loc)

  return (
    <div className="fixed inset-0 z-50 flex items-end" onClick={onClose}>
      <div
        className="w-full max-w-md mx-auto bg-gray-100 rounded-t-2xl shadow-xl max-h-[85vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="bg-white flex items-center justify-between px-4 py-3 border-b border-gray-100 rounded-t-2xl">
          <h2 className="font-bold text-base text-dark">{dayLabel}曜日のメニュー</h2>
          <button onClick={onClose} className="text-gray-400 text-xl px-2">✕</button>
        </div>
        <div className="bg-white px-4 pb-3 flex flex-col gap-2 border-b border-gray-100">
          <div className="flex bg-gray-100 rounded-lg p-0.5 mt-2">
            {(['strength', 'fat_loss'] as Goal[]).map(g => (
              <button key={g} onClick={() => setGoal(g)}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${goal === g ? 'bg-dark text-white' : 'text-gray-500'}`}>
                {g === 'strength' ? '💪 筋力アップ' : '🔥 脂肪燃焼'}
              </button>
            ))}
          </div>
          <div className="flex bg-gray-100 rounded-lg p-0.5">
            {(['home', 'outdoor'] as LocOption[]).map(l => (
              <button key={l} onClick={() => setLoc(l)}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${loc === l ? 'bg-brand text-white' : 'text-gray-500'}`}>
                {l === 'home' ? '🏠 自宅' : '🌳 屋外'}
              </button>
            ))}
          </div>
        </div>
        <div className="p-3 flex flex-col gap-2">
          {templates.map(t => (
            <button key={t.id} onClick={() => onSelect(t)}
              className="bg-white rounded-xl p-3.5 flex items-center gap-3 text-left w-full shadow-sm active:scale-95 transition-transform">
              <div className="w-9 h-9 bg-orange-50 rounded-lg flex items-center justify-center text-xl shrink-0">
                {t.goal === 'strength' ? '💪' : '🔥'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-dark">{t.name}</p>
                <p className="text-xs text-gray-400">{t.exercises.length}種目 · 約{t.estimatedMinutes}分 · {t.exercises.reduce((s, e) => s + e.calorieEstimate, 0)}kcal</p>
              </div>
              <span className="text-gray-300 text-lg">›</span>
            </button>
          ))}
          <button onClick={() => onSelect(null)}
            className="bg-white rounded-xl p-3.5 flex items-center gap-3 text-left w-full opacity-60 border border-dashed border-gray-300 active:scale-95 transition-transform">
            <div className="w-9 h-9 bg-gray-100 rounded-lg flex items-center justify-center text-xl shrink-0">😴</div>
            <div>
              <p className="font-semibold text-sm text-gray-400">休息日に設定</p>
              <p className="text-xs text-gray-300">この日はメニューなし</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  )
}
