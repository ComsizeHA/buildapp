import type { ExerciseIntensity } from '@/types'

const OPTIONS: { value: ExerciseIntensity; label: string }[] = [
  { value: 'light',  label: '弱' },
  { value: 'medium', label: '中' },
  { value: 'hard',   label: '強' },
]

interface Props {
  value: ExerciseIntensity
  onChange: (v: ExerciseIntensity) => void
}

export function IntensityToggle({ value, onChange }: Props) {
  return (
    <div className="flex bg-gray-100 rounded-lg p-0.5">
      {OPTIONS.map(opt => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors
            ${value === opt.value ? 'bg-brand text-white' : 'text-gray-500'}`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}
