import { describe, it, expect } from 'vitest'
import { MENU_TEMPLATES } from '@/data/presets'

describe('MENU_TEMPLATES', () => {
  it('全テンプレートは estimatedMinutes が 15-30 の範囲', () => {
    for (const t of MENU_TEMPLATES) {
      expect(t.estimatedMinutes).toBeGreaterThanOrEqual(15)
      expect(t.estimatedMinutes).toBeLessThanOrEqual(30)
    }
  })

  it('全テンプレートは exercises が 1 件以上', () => {
    for (const t of MENU_TEMPLATES) {
      expect(t.exercises.length).toBeGreaterThan(0)
    }
  })

  it('全 exercise は intensityVariants.light と hard を持つ', () => {
    for (const t of MENU_TEMPLATES) {
      for (const ex of t.exercises) {
        expect(ex.intensityVariants.light).toBeDefined()
        expect(ex.intensityVariants.hard).toBeDefined()
      }
    }
  })
})
