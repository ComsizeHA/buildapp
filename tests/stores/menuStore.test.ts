// @vitest-environment happy-dom
import { describe, it, expect, beforeEach } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useMenuStore } from '@/stores/menuStore'

describe('menuStore', () => {
  beforeEach(() => {
    useMenuStore.setState({
      weeklyPlan: {
        mon: { menuTemplateId: null, intensity: 'medium', location: 'home', notificationTime: null, exerciseOverrides: {} },
        tue: { menuTemplateId: null, intensity: 'medium', location: 'home', notificationTime: null, exerciseOverrides: {} },
        wed: { menuTemplateId: null, intensity: 'medium', location: 'home', notificationTime: null, exerciseOverrides: {} },
        thu: { menuTemplateId: null, intensity: 'medium', location: 'home', notificationTime: null, exerciseOverrides: {} },
        fri: { menuTemplateId: null, intensity: 'medium', location: 'home', notificationTime: null, exerciseOverrides: {} },
        sat: { menuTemplateId: null, intensity: 'medium', location: 'home', notificationTime: null, exerciseOverrides: {} },
        sun: { menuTemplateId: null, intensity: 'medium', location: 'home', notificationTime: null, exerciseOverrides: {} },
      }
    })
  })

  it('setDayPlan で指定曜日のプランが更新される', () => {
    const { result } = renderHook(() => useMenuStore())
    act(() => {
      result.current.setDayPlan('mon', {
        menuTemplateId: 'upper-home',
        intensity: 'medium',
        location: 'home',
        notificationTime: null,
        exerciseOverrides: {},
      })
    })
    expect(result.current.weeklyPlan.mon.menuTemplateId).toBe('upper-home')
  })

  it('setExerciseOverride で種目個別強度が上書きされる', () => {
    const { result } = renderHook(() => useMenuStore())
    act(() => {
      result.current.setDayPlan('mon', {
        menuTemplateId: 'upper-home',
        intensity: 'medium',
        location: 'home',
        notificationTime: null,
        exerciseOverrides: {},
      })
      result.current.setExerciseOverride('mon', 'pushup', 'light')
    })
    expect(result.current.weeklyPlan.mon.exerciseOverrides['pushup']).toBe('light')
  })
})
