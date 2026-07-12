export type ExerciseIntensity = 'light' | 'medium' | 'hard'
export type DayOfWeek = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'
export type Goal = 'strength' | 'fat_loss'
export type Location = 'home' | 'outdoor' | 'both'

export interface ExerciseVariant {
  id: string
  name: string
  sets?: number
  reps?: number
  durationSec?: number
  calorieEstimate: number
}

export interface Exercise extends ExerciseVariant {
  intensityVariants: {
    light: ExerciseVariant
    hard: ExerciseVariant
  }
}

export interface MenuTemplate {
  id: string
  name: string
  goal: Goal
  location: Location
  estimatedMinutes: number
  exercises: Exercise[]
}

export interface DayPlan {
  menuTemplateId: string | null
  intensity: ExerciseIntensity
  location: Exclude<Location, 'both'>
  notificationTime: string | null
  exerciseOverrides: Record<string, ExerciseIntensity>
}

export type WeeklyPlan = Record<DayOfWeek, DayPlan>

export interface DayLog {
  date: string
  menuTemplateId: string
  completedExerciseIds: string[]
  totalCalories: number
  completedAt: string | null
}

export type WorkoutLog = Record<string, DayLog>

export interface Badge {
  id: string
  name: string
  emoji: string
  description: string
  unlockedAt: string | null
}

export interface AppSettings {
  defaultLocation: Exclude<Location, 'both'>
  defaultIntensity: ExerciseIntensity
  streakThreshold: number
  goal: Goal
}
