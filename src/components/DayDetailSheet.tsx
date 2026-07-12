import { useWorkoutStore } from '@/stores/workoutStore'
import { getTemplateById } from '@/data/presets'
import { ExerciseButton } from './ExerciseButton'

interface Props {
  date: string
  onClose: () => void
}

export function DayDetailSheet({ date, onClose }: Props) {
  const log = useWorkoutStore(s => s.logs[date])
  const toggleExercise = useWorkoutStore(s => s.toggleExercise)
  const template = log ? getTemplateById(log.menuTemplateId) : undefined

  return (
    <div className="fixed inset-0 z-50 flex items-end" onClick={onClose}>
      <div
        className="w-full max-w-md mx-auto bg-white rounded-t-2xl shadow-xl max-h-[80vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <div>
            <p className="text-xs text-gray-400">{date}</p>
            <h2 className="font-bold text-base text-dark">{template?.name ?? 'メニューなし'}</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 text-xl px-2">✕</button>
        </div>
        {template && log ? (
          <div className="p-3 flex flex-col gap-2">
            {template.exercises.map(ex => (
              <ExerciseButton
                key={ex.id}
                exercise={{ ...ex, baseId: ex.id }}
                isCompleted={log.completedExerciseIds.includes(ex.id)}
                onToggle={(id) => toggleExercise(date, id, template.id)}
              />
            ))}
            <div className="text-center text-xs text-gray-400 mt-2">
              {log.completedExerciseIds.length}/{template.exercises.length}種目完了 · {log.totalCalories} kcal
            </div>
          </div>
        ) : (
          <p className="p-6 text-center text-gray-400">この日のメニューはありません</p>
        )}
      </div>
    </div>
  )
}
