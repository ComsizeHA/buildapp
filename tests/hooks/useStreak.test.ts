import { describe, it, expect } from 'vitest'
import { calcStreak } from '@/hooks/useStreak'

describe('calcStreak', () => {
  it('連続した日付でストリークが正しく計算される', () => {
    const logs = {
      '2026-07-10': { completedExerciseIds: ['a', 'b'], totalCalories: 0, date: '2026-07-10', menuTemplateId: 'x', completedAt: null },
      '2026-07-11': { completedExerciseIds: ['a'], totalCalories: 0, date: '2026-07-11', menuTemplateId: 'x', completedAt: null },
      '2026-07-12': { completedExerciseIds: ['a', 'b'], totalCalories: 0, date: '2026-07-12', menuTemplateId: 'x', completedAt: null },
    }
    const { current } = calcStreak(logs, '2026-07-12')
    expect(current).toBe(3)
  })

  it('途切れた日付でストリークが1になる', () => {
    const logs = {
      '2026-07-10': { completedExerciseIds: ['a'], totalCalories: 0, date: '2026-07-10', menuTemplateId: 'x', completedAt: null },
      '2026-07-12': { completedExerciseIds: ['a'], totalCalories: 0, date: '2026-07-12', menuTemplateId: 'x', completedAt: null },
    }
    const { current } = calcStreak(logs, '2026-07-12')
    expect(current).toBe(1)
  })

  it('ログなしでストリークが0', () => {
    const { current } = calcStreak({}, '2026-07-12')
    expect(current).toBe(0)
  })
})
