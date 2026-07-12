import type { ExerciseVariant } from '@/types'

interface Props {
  exercise: ExerciseVariant & { baseId: string }
  isCompleted: boolean
  isActive?: boolean
  onToggle: (id: string) => void
}

function formatDetail(ex: ExerciseVariant): string {
  const parts: string[] = []
  if (ex.sets) parts.push(`${ex.sets}セット`)
  if (ex.reps) parts.push(`× ${ex.reps}回`)
  if (ex.durationSec) parts.push(`${ex.durationSec}秒`)
  parts.push(`· ${ex.calorieEstimate}kcal`)
  return parts.join(' ')
}

export function ExerciseButton({ exercise, isCompleted, isActive = false, onToggle }: Props) {
  return (
    <div className={`rounded-xl p-3.5 flex items-center gap-3 transition-all
      ${isCompleted
        ? 'bg-green-50 opacity-70'
        : isActive
          ? 'bg-white shadow-sm border-brand border-2'
          : 'bg-white shadow-sm'
      }`}>
      <div className="flex-1 min-w-0">
        <p className={`font-semibold text-sm ${isCompleted ? 'line-through text-green-700' : 'text-gray-900'}`}>
          {exercise.name}
        </p>
        <p className={`text-xs mt-0.5 ${isCompleted ? 'text-green-500' : 'text-gray-400'}`}>
          {formatDetail(exercise)}
        </p>
      </div>
      <button
        onClick={() => onToggle(exercise.baseId)}
        className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors
          ${isCompleted
            ? 'bg-green-500 text-white'
            : isActive
              ? 'bg-brand text-white'
              : 'bg-gray-100 text-gray-400 hover:bg-brand hover:text-white'
          }`}
      >
        {isCompleted ? '✓ 完了' : isActive ? '完了!' : '完了'}
      </button>
    </div>
  )
}
