import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay } from 'date-fns'
import type { DayLog } from '@/types'
import { useStreak } from '@/hooks/useStreak'

type DayStatus = 'full' | 'partial' | 'skip' | 'future' | 'today'

function getDayStatus(dateStr: string, today: string, logs: Record<string, DayLog>): DayStatus {
  if (dateStr > today) return 'future'
  if (dateStr === today) return 'today'
  const log = logs[dateStr]
  if (!log || log.completedExerciseIds.length === 0) return 'skip'
  return log.completedAt ? 'full' : 'partial'
}

const STATUS_STYLES: Record<DayStatus, string> = {
  full:    'bg-brand text-white font-bold',
  partial: 'bg-amber text-white font-bold',
  skip:    'bg-gray-100 text-gray-300 border border-dashed border-gray-300',
  today:   'bg-dark text-white font-bold ring-2 ring-brand',
  future:  'text-gray-500',
}

interface Props {
  year: number
  month: number
  logs: Record<string, DayLog>
  today: string
  onSelectDate: (date: string) => void
}

export function CalendarGrid({ year, month, logs, today, onSelectDate }: Props) {
  const first = startOfMonth(new Date(year, month))
  const last  = endOfMonth(new Date(year, month))
  const days  = eachDayOfInterval({ start: first, end: last })
  const startPad = getDay(first)
  const DAY_LABELS = ['日', '月', '火', '水', '木', '金', '土']

  const monthDays = days.map(d => format(d, 'yyyy-MM-dd')).filter(d => d <= today)
  const fullDays    = monthDays.filter(d => getDayStatus(d, today, logs) === 'full').length
  const partialDays = monthDays.filter(d => getDayStatus(d, today, logs) === 'partial').length
  const achieved = fullDays + partialDays
  const rate = monthDays.length > 0 ? Math.round((achieved / monthDays.length) * 100) : 0
  const { currentStreak } = useStreak()

  return (
    <div>
      <div className="flex justify-around text-center py-3 border-b border-gray-100 bg-white">
        <div><p className="text-lg font-black text-brand">{achieved}</p><p className="text-xs text-gray-400">今月達成日</p></div>
        <div><p className="text-lg font-black text-dark">{fullDays}</p><p className="text-xs text-gray-400">完全達成</p></div>
        <div><p className="text-lg font-black text-green-500">{rate}%</p><p className="text-xs text-gray-400">達成率</p></div>
        <div><p className="text-lg font-black text-orange-500">🔥 {currentStreak}日</p><p className="text-xs text-gray-400">連続達成</p></div>
      </div>
      <div className="grid grid-cols-7 bg-white px-2 pt-2">
        {DAY_LABELS.map((d, i) => (
          <div key={d} className={`text-center text-xs font-semibold py-1 ${i === 0 ? 'text-red-400' : i === 6 ? 'text-blue-400' : 'text-gray-400'}`}>{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 bg-white px-2 pb-4 gap-y-1">
        {Array.from({ length: startPad }).map((_, i) => <div key={`pad-${i}`} />)}
        {days.map(day => {
          const dateStr = format(day, 'yyyy-MM-dd')
          const status  = getDayStatus(dateStr, today, logs)
          return (
            <div key={dateStr} className="flex justify-center items-center py-0.5">
              <button
                onClick={() => status !== 'future' && onSelectDate(dateStr)}
                disabled={status === 'future'}
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs transition-transform active:scale-95 ${STATUS_STYLES[status]}`}
              >
                {day.getDate()}
              </button>
            </div>
          )
        })}
      </div>
      <div className="flex gap-4 px-4 py-2 text-xs text-gray-500 bg-white border-t border-gray-100">
        <span><span className="inline-block w-2.5 h-2.5 rounded-full bg-brand mr-1"/>全完了</span>
        <span><span className="inline-block w-2.5 h-2.5 rounded-full bg-amber mr-1"/>一部完了</span>
        <span><span className="inline-block w-2.5 h-2.5 rounded-full bg-gray-200 border border-dashed border-gray-300 mr-1"/>スキップ</span>
      </div>
    </div>
  )
}
