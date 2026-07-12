import { useState } from 'react'
import { format, addMonths, subMonths } from 'date-fns'
import { useWorkoutStore } from '@/stores/workoutStore'
import { CalendarGrid } from '@/components/CalendarGrid'
import { DayDetailSheet } from '@/components/DayDetailSheet'

export function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const logs = useWorkoutStore(s => s.logs)
  const today = format(new Date(), 'yyyy-MM-dd')

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-white flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <button onClick={() => setCurrentDate(subMonths(currentDate, 1))} className="text-gray-400 text-xl px-2">‹</button>
        <h1 className="font-bold text-lg text-dark">{currentDate.getFullYear()}年 {currentDate.getMonth() + 1}月</h1>
        <button onClick={() => setCurrentDate(addMonths(currentDate, 1))} className="text-gray-400 text-xl px-2">›</button>
      </div>
      <CalendarGrid
        year={currentDate.getFullYear()}
        month={currentDate.getMonth()}
        logs={logs}
        today={today}
        onSelectDate={setSelectedDate}
      />
      {selectedDate && <DayDetailSheet date={selectedDate} onClose={() => setSelectedDate(null)} />}
    </div>
  )
}
