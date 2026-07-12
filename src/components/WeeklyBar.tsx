import { format, subDays, startOfWeek } from 'date-fns'
import { ja } from 'date-fns/locale'
import type { DayLog } from '@/types'

type BarStatus = 'full' | 'partial' | 'skip' | 'future'

interface Props { logs: Record<string, DayLog>; weekStart?: Date }

export function WeeklyBar({ logs, weekStart }: Props) {
  const start = weekStart ?? startOfWeek(subDays(new Date(), 7), { weekStartsOn: 1 })
  const today = format(new Date(), 'yyyy-MM-dd')

  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(start)
    date.setDate(date.getDate() + i)
    const dateStr = format(date, 'yyyy-MM-dd')
    const log = logs[dateStr]
    let status: BarStatus = 'future'
    if (dateStr <= today) {
      if (!log || log.completedExerciseIds.length === 0) status = 'skip'
      else if (log.completedAt) status = 'full'
      else status = 'partial'
    }
    return { dateStr, label: format(date, 'E', { locale: ja }), status }
  })

  const BAR_COLOR: Record<BarStatus, string> = {
    full: 'bg-brand', partial: 'bg-amber', skip: 'bg-gray-200', future: 'bg-gray-100',
  }

  return (
    <div className="flex items-end gap-1.5 h-20">
      {days.map(({ dateStr, label, status }) => (
        <div key={dateStr} className="flex flex-col items-center gap-1 flex-1">
          <div className={`w-full rounded-t-sm flex-1 min-h-[8px] ${BAR_COLOR[status]}`} />
          <span className="text-xs text-gray-400">{label}</span>
        </div>
      ))}
    </div>
  )
}
