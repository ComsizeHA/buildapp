import { Routes, Route } from 'react-router-dom'
import { BottomNav } from './components/BottomNav'
import { TodayPage } from './pages/TodayPage'
import { CalendarPage } from './pages/CalendarPage'
import { MenuPage } from './pages/MenuPage'
import { AchievementsPage } from './pages/AchievementsPage'
import { useNotificationScheduler } from './hooks/useNotification'

export default function App() {
  useNotificationScheduler()
  return (
    <div className="min-h-screen bg-gray-100 max-w-md mx-auto relative">
      <main className="pb-20">
        <Routes>
          <Route path="/"              element={<TodayPage />} />
          <Route path="/calendar"      element={<CalendarPage />} />
          <Route path="/menu"          element={<MenuPage />} />
          <Route path="/achievements"  element={<AchievementsPage />} />
        </Routes>
      </main>
      <BottomNav />
    </div>
  )
}
