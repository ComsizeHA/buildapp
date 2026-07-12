import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Badge } from '@/types'

const INITIAL_BADGES: Badge[] = [
  { id: 'streak-3',   name: '3日連続',         emoji: '🔥', description: '3日連続達成',             unlockedAt: null },
  { id: 'streak-7',   name: '7日連続',         emoji: '⚡', description: '7日連続達成',             unlockedAt: null },
  { id: 'streak-14',  name: '14日連続',        emoji: '🌟', description: '14日連続達成',            unlockedAt: null },
  { id: 'total-30',   name: '30日達成',        emoji: '🏆', description: '累計30日達成',            unlockedAt: null },
  { id: 'hard-mode',  name: '強度アップ',      emoji: '💪', description: '種目を強に切り替えて完了', unlockedAt: null },
  { id: 'early-bird', name: '早朝の鷹',        emoji: '🦅', description: '7時前に全完了',           unlockedAt: null },
  { id: 'comeback',   name: '復活！',          emoji: '🔄', description: '3日以上休んで再開',       unlockedAt: null },
  { id: 'perfect-10', name: 'パーフェクト×10', emoji: '💯', description: '全種完了を10回',          unlockedAt: null },
]

interface AchievementStoreState {
  badges: Badge[]
  currentStreak: number
  longestStreak: number
  totalCompletedDays: number
  totalCalories: number
  unlockBadge: (id: string) => void
  setStreak: (current: number, longest: number) => void
  incrementTotal: (calories: number) => void
}

export const useAchievementStore = create<AchievementStoreState>()(
  persist(
    (set) => ({
      badges: INITIAL_BADGES,
      currentStreak: 0,
      longestStreak: 0,
      totalCompletedDays: 0,
      totalCalories: 0,
      unlockBadge: (id) =>
        set(s => ({
          badges: s.badges.map(b =>
            b.id === id && !b.unlockedAt ? { ...b, unlockedAt: new Date().toISOString() } : b
          ),
        })),
      setStreak: (current, longest) => set({ currentStreak: current, longestStreak: longest }),
      incrementTotal: (calories) =>
        set(s => ({
          totalCompletedDays: s.totalCompletedDays + 1,
          totalCalories: s.totalCalories + calories,
        })),
    }),
    { name: 'achievement-store' }
  )
)
