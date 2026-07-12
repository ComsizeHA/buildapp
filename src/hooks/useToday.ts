import { format } from 'date-fns'
import { useMemo } from 'react'
import { useMenuStore } from '@/stores/menuStore'
import { useWorkoutStore } from '@/stores/workoutStore'
import { getTemplateById } from '@/data/presets'
import { DAY_MAP } from '@/utils/dateUtils'
import type { ExerciseVariant, ExerciseIntensity } from '@/types'

export function useToday(dateStr?: string) {
  const today = dateStr ?? format(new Date(), 'yyyy-MM-dd')
  const dayKey = DAY_MAP[new Date(today + 'T00:00:00').getDay()]

  const dayPlan = useMenuStore(s => s.weeklyPlan[dayKey])
  const log = useWorkoutStore(s => s.logs[today])
  const toggleExercise = useWorkoutStore(s => s.toggleExercise)

  const template = dayPlan.menuTemplateId ? getTemplateById(dayPlan.menuTemplateId) : undefined

  const resolvedExercises: (ExerciseVariant & { baseId: string })[] = useMemo(() => {
    if (!template) return []
    return template.exercises.map(ex => {
      const override = dayPlan.exerciseOverrides[ex.id] as ExerciseIntensity | undefined
      const intensity = override ?? dayPlan.intensity
      if (intensity === 'light') return { ...ex.intensityVariants.light, baseId: ex.id }
      if (intensity === 'hard')  return { ...ex.intensityVariants.hard,  baseId: ex.id }
      return { id: ex.id, name: ex.name, sets: ex.sets, reps: ex.reps, durationSec: ex.durationSec, calorieEstimate: ex.calorieEstimate, baseId: ex.id }
    })
  }, [template, dayPlan])

  const completedIds = log?.completedExerciseIds ?? []
  const totalCalories = resolvedExercises
    .filter(ex => completedIds.includes(ex.baseId))
    .reduce((sum, ex) => sum + ex.calorieEstimate, 0)
  const estimatedCalories = resolvedExercises.reduce((s, e) => s + e.calorieEstimate, 0)
  const isAllCompleted = resolvedExercises.length > 0 && resolvedExercises.every(ex => completedIds.includes(ex.baseId))

  return {
    today,
    dayPlan,
    template,
    resolvedExercises,
    completedIds,
    totalCalories,
    estimatedCalories,
    isAllCompleted,
    toggle: (exerciseId: string) => {
      // exerciseId is the resolved variant id; find the base id to store consistently
      const exercise = resolvedExercises.find(e => e.id === exerciseId || e.baseId === exerciseId)
      const baseId = exercise?.baseId ?? exerciseId
      if (template) toggleExercise(today, baseId, template.id)
    },
  }
}
