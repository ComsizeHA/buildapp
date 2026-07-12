import { NavLink } from 'react-router-dom'

const NAV_ITEMS = [
  { to: '/',              label: '今日',       emoji: '🏃' },
  { to: '/calendar',     label: 'カレンダー',  emoji: '📅' },
  { to: '/menu',         label: 'メニュー',    emoji: '📋' },
  { to: '/achievements', label: '実績',        emoji: '🏆' },
]

export function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-dark border-t border-gray-800 flex z-50 max-w-md mx-auto">
      {NAV_ITEMS.map(item => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/'}
          className={({ isActive }) =>
            `flex-1 flex flex-col items-center py-3 gap-0.5 text-xs transition-colors
             ${isActive ? 'text-brand' : 'text-gray-500'}`
          }
        >
          <span className="text-xl">{item.emoji}</span>
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
