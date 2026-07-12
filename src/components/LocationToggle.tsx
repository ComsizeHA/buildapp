type LocOption = 'home' | 'outdoor'

interface Props {
  value: LocOption
  onChange: (v: LocOption) => void
}

export function LocationToggle({ value, onChange }: Props) {
  return (
    <div className="flex bg-gray-100 rounded-lg p-0.5">
      {(['home', 'outdoor'] as LocOption[]).map(loc => (
        <button
          key={loc}
          onClick={() => onChange(loc)}
          className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors
            ${value === loc ? 'bg-dark text-white' : 'text-gray-500'}`}
        >
          {loc === 'home' ? '🏠 自宅' : '🌳 屋外'}
        </button>
      ))}
    </div>
  )
}
