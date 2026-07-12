// @vitest-environment happy-dom
import { describe, it, expect, beforeEach } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useWorkoutStore } from '@/stores/workoutStore'

describe('workoutStore', () => {
  beforeEach(() => {
    useWorkoutStore.setState({ logs: {} })
  })

  it('toggleExercise で種目が完了リストに追加される', () => {
    const { result } = renderHook(() => useWorkoutStore())
    act(() => {
      result.current.toggleExercise('2026-07-12', 'pushup', 'upper-home')
    })
    expect(result.current.logs['2026-07-12'].completedExerciseIds).toContain('pushup')
  })

  it('toggleExercise で完了済み種目は削除される', () => {
    const { result } = renderHook(() => useWorkoutStore())
    act(() => {
      result.current.toggleExercise('2026-07-12', 'pushup', 'upper-home')
      result.current.toggleExercise('2026-07-12', 'pushup', 'upper-home')
    })
    expect(result.current.logs['2026-07-12'].completedExerciseIds).not.toContain('pushup')
  })

  it('getLog は存在しない日付で undefined を返す', () => {
    const { result } = renderHook(() => useWorkoutStore())
    expect(result.current.getLog('2026-01-01')).toBeUndefined()
  })
})
