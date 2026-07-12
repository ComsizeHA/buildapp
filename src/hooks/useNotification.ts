import { useEffect } from 'react'
import { useMenuStore } from '@/stores/menuStore'
import { DAY_MAP } from '@/utils/dateUtils'

export async function requestNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) return false
  if (Notification.permission === 'granted') return true
  const result = await Notification.requestPermission()
  return result === 'granted'
}

export function useNotificationScheduler() {
  const weeklyPlan = useMenuStore(s => s.weeklyPlan)

  useEffect(() => {
    if (!('Notification' in window)) return
    const dayKey = DAY_MAP[new Date().getDay()]
    const plan = weeklyPlan[dayKey]
    if (!plan.notificationTime || Notification.permission !== 'granted') return

    const [hours, minutes] = plan.notificationTime.split(':').map(Number)
    const now = new Date()
    const target = new Date(now)
    target.setHours(hours, minutes, 0, 0)

    const diff = target.getTime() - now.getTime()
    if (diff <= 0) return

    const timer = setTimeout(() => {
      new Notification('筋トレの時間です！', {
        body: '今日のメニューを始めましょう 💪',
        icon: '/icon-192.png',
      })
    }, diff)

    return () => clearTimeout(timer)
  }, [weeklyPlan])
}
