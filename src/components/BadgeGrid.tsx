import type { Badge } from '@/types'

interface Props { badges: Badge[] }

export function BadgeGrid({ badges }: Props) {
  return (
    <div className="grid grid-cols-4 gap-3">
      {badges.map(badge => (
        <div key={badge.id} className={`flex flex-col items-center gap-1 transition-opacity ${badge.unlockedAt ? '' : 'opacity-30'}`}>
          <span className="text-3xl">{badge.emoji}</span>
          <span className="text-xs text-center text-gray-500 leading-tight">{badge.name}</span>
        </div>
      ))}
    </div>
  )
}
