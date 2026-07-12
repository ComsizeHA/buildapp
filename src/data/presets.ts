import type { MenuTemplate, Goal, Location } from '@/types'

export const MENU_TEMPLATES: MenuTemplate[] = [
  {
    id: 'upper-home',
    name: '上半身トレーニング',
    goal: 'strength',
    location: 'home',
    estimatedMinutes: 25,
    exercises: [
      {
        id: 'pushup', name: 'プッシュアップ', sets: 3, reps: 15, calorieEstimate: 30,
        intensityVariants: {
          light: { id: 'pushup-l', name: '膝つきプッシュアップ', sets: 3, reps: 10, calorieEstimate: 20 },
          hard:  { id: 'pushup-h', name: 'ダイヤモンドプッシュアップ', sets: 3, reps: 12, calorieEstimate: 35 },
        },
      },
      {
        id: 'squat-upper', name: 'スクワット', sets: 3, reps: 20, calorieEstimate: 35,
        intensityVariants: {
          light: { id: 'squat-upper-l', name: 'チェアスクワット', sets: 3, reps: 15, calorieEstimate: 25 },
          hard:  { id: 'squat-upper-h', name: 'ジャンプスクワット', sets: 3, reps: 15, calorieEstimate: 45 },
        },
      },
      {
        id: 'plank', name: 'プランク', sets: 3, durationSec: 60, calorieEstimate: 25,
        intensityVariants: {
          light: { id: 'plank-l', name: '膝つきプランク', sets: 3, durationSec: 45, calorieEstimate: 15 },
          hard:  { id: 'plank-h', name: 'プランク+肩タップ', sets: 3, durationSec: 60, calorieEstimate: 30 },
        },
      },
      {
        id: 'mountain', name: 'マウンテンクライマー', sets: 3, durationSec: 30, calorieEstimate: 30,
        intensityVariants: {
          light: { id: 'mountain-l', name: 'スローマウンテンクライマー', sets: 3, durationSec: 30, calorieEstimate: 20 },
          hard:  { id: 'mountain-h', name: 'マウンテンクライマー(高速)', sets: 3, durationSec: 45, calorieEstimate: 40 },
        },
      },
    ],
  },
  {
    id: 'lower-home',
    name: '下半身トレーニング',
    goal: 'strength',
    location: 'home',
    estimatedMinutes: 25,
    exercises: [
      {
        id: 'squat-lower', name: 'スクワット', sets: 3, reps: 20, calorieEstimate: 35,
        intensityVariants: {
          light: { id: 'squat-lower-l', name: 'チェアスクワット', sets: 3, reps: 15, calorieEstimate: 25 },
          hard:  { id: 'squat-lower-h', name: 'ジャンプスクワット', sets: 3, reps: 15, calorieEstimate: 45 },
        },
      },
      {
        id: 'lunge', name: 'ランジ', sets: 3, reps: 10, calorieEstimate: 30,
        intensityVariants: {
          light: { id: 'lunge-l', name: 'その場ランジ', sets: 3, reps: 8, calorieEstimate: 20 },
          hard:  { id: 'lunge-h', name: 'ジャンプランジ', sets: 3, reps: 10, calorieEstimate: 40 },
        },
      },
      {
        id: 'calf', name: 'カーフレイズ', sets: 3, reps: 20, calorieEstimate: 25,
        intensityVariants: {
          light: { id: 'calf-l', name: 'カーフレイズ(両足)', sets: 3, reps: 15, calorieEstimate: 15 },
          hard:  { id: 'calf-h', name: 'カーフレイズ(片足)', sets: 3, reps: 15, calorieEstimate: 30 },
        },
      },
      {
        id: 'glute', name: 'グルートブリッジ', sets: 3, reps: 15, calorieEstimate: 40,
        intensityVariants: {
          light: { id: 'glute-l', name: 'ヒップリフト', sets: 3, reps: 12, calorieEstimate: 25 },
          hard:  { id: 'glute-h', name: '片足グルートブリッジ', sets: 3, reps: 12, calorieEstimate: 50 },
        },
      },
    ],
  },
  {
    id: 'fullbody-home',
    name: '全身トレーニング',
    goal: 'strength',
    location: 'home',
    estimatedMinutes: 30,
    exercises: [
      {
        id: 'burpee', name: 'バーピー', sets: 3, reps: 10, calorieEstimate: 50,
        intensityVariants: {
          light: { id: 'burpee-l', name: 'ステップバーピー', sets: 3, reps: 8, calorieEstimate: 35 },
          hard:  { id: 'burpee-h', name: 'バーピー+プッシュアップ', sets: 3, reps: 10, calorieEstimate: 60 },
        },
      },
      {
        id: 'pushup-fb', name: 'プッシュアップ', sets: 3, reps: 15, calorieEstimate: 30,
        intensityVariants: {
          light: { id: 'pushup-fb-l', name: '膝つきプッシュアップ', sets: 3, reps: 10, calorieEstimate: 20 },
          hard:  { id: 'pushup-fb-h', name: 'ダイヤモンドプッシュアップ', sets: 3, reps: 12, calorieEstimate: 35 },
        },
      },
      {
        id: 'squat-fb', name: 'スクワット', sets: 3, reps: 20, calorieEstimate: 35,
        intensityVariants: {
          light: { id: 'squat-fb-l', name: 'チェアスクワット', sets: 3, reps: 15, calorieEstimate: 25 },
          hard:  { id: 'squat-fb-h', name: 'ジャンプスクワット', sets: 3, reps: 15, calorieEstimate: 45 },
        },
      },
      {
        id: 'plank-fb', name: 'プランク', sets: 3, durationSec: 60, calorieEstimate: 25,
        intensityVariants: {
          light: { id: 'plank-fb-l', name: '膝つきプランク', sets: 3, durationSec: 45, calorieEstimate: 15 },
          hard:  { id: 'plank-fb-h', name: 'プランク+肩タップ', sets: 3, durationSec: 60, calorieEstimate: 30 },
        },
      },
      {
        id: 'jumpjack', name: 'ジャンピングジャック', sets: 3, reps: 30, calorieEstimate: 30,
        intensityVariants: {
          light: { id: 'jumpjack-l', name: 'ステップジャック', sets: 3, reps: 20, calorieEstimate: 20 },
          hard:  { id: 'jumpjack-h', name: 'ジャンピングジャック(高速)', sets: 3, reps: 40, calorieEstimate: 40 },
        },
      },
    ],
  },
  {
    id: 'core-home',
    name: '体幹・ストレッチ',
    goal: 'strength',
    location: 'home',
    estimatedMinutes: 15,
    exercises: [
      {
        id: 'plank-core', name: 'プランク', sets: 3, durationSec: 60, calorieEstimate: 20,
        intensityVariants: {
          light: { id: 'plank-core-l', name: '膝つきプランク', sets: 3, durationSec: 45, calorieEstimate: 12 },
          hard:  { id: 'plank-core-h', name: 'プランク+肩タップ', sets: 3, durationSec: 60, calorieEstimate: 25 },
        },
      },
      {
        id: 'side-plank', name: 'サイドプランク', sets: 2, durationSec: 30, calorieEstimate: 15,
        intensityVariants: {
          light: { id: 'side-plank-l', name: '膝つきサイドプランク', sets: 2, durationSec: 20, calorieEstimate: 10 },
          hard:  { id: 'side-plank-h', name: 'サイドプランク+足上げ', sets: 2, durationSec: 30, calorieEstimate: 20 },
        },
      },
      {
        id: 'bridge', name: 'ブリッジ', sets: 3, reps: 15, calorieEstimate: 15,
        intensityVariants: {
          light: { id: 'bridge-l', name: 'ヒップリフト(保持)', sets: 3, reps: 12, calorieEstimate: 10 },
          hard:  { id: 'bridge-h', name: '片足ブリッジ', sets: 3, reps: 12, calorieEstimate: 20 },
        },
      },
      {
        id: 'stretch', name: '全身ストレッチ', sets: 1, durationSec: 120, calorieEstimate: 10,
        intensityVariants: {
          light: { id: 'stretch-l', name: '全身ストレッチ', sets: 1, durationSec: 120, calorieEstimate: 10 },
          hard:  { id: 'stretch-h', name: '全身ストレッチ（深め）', sets: 1, durationSec: 180, calorieEstimate: 15 },
        },
      },
    ],
  },
  {
    id: 'cardio-home',
    name: '有酸素サーキット',
    goal: 'fat_loss',
    location: 'home',
    estimatedMinutes: 20,
    exercises: [
      {
        id: 'jj-cardio', name: 'ジャンピングジャック', sets: 4, reps: 30, calorieEstimate: 40,
        intensityVariants: {
          light: { id: 'jj-cardio-l', name: 'ステップジャック', sets: 4, reps: 20, calorieEstimate: 25 },
          hard:  { id: 'jj-cardio-h', name: 'ジャンピングジャック(高速)', sets: 4, reps: 40, calorieEstimate: 55 },
        },
      },
      {
        id: 'burpee-cardio', name: 'バーピー', sets: 3, reps: 10, calorieEstimate: 50,
        intensityVariants: {
          light: { id: 'burpee-cardio-l', name: 'ステップバーピー', sets: 3, reps: 8, calorieEstimate: 35 },
          hard:  { id: 'burpee-cardio-h', name: 'バーピー+プッシュアップ', sets: 3, reps: 10, calorieEstimate: 65 },
        },
      },
      {
        id: 'mountain-cardio', name: 'マウンテンクライマー', sets: 3, durationSec: 30, calorieEstimate: 45,
        intensityVariants: {
          light: { id: 'mountain-cardio-l', name: 'スローマウンテンクライマー', sets: 3, durationSec: 30, calorieEstimate: 30 },
          hard:  { id: 'mountain-cardio-h', name: 'マウンテンクライマー(高速)', sets: 3, durationSec: 45, calorieEstimate: 60 },
        },
      },
      {
        id: 'highknee', name: 'ハイニー', sets: 3, durationSec: 30, calorieEstimate: 45,
        intensityVariants: {
          light: { id: 'highknee-l', name: 'マーチング', sets: 3, durationSec: 30, calorieEstimate: 25 },
          hard:  { id: 'highknee-h', name: 'ハイニー(高速)', sets: 3, durationSec: 45, calorieEstimate: 60 },
        },
      },
      {
        id: 'squat-cardio', name: 'スクワット', sets: 3, reps: 20, calorieEstimate: 35,
        intensityVariants: {
          light: { id: 'squat-cardio-l', name: 'チェアスクワット', sets: 3, reps: 15, calorieEstimate: 25 },
          hard:  { id: 'squat-cardio-h', name: 'ジャンプスクワット', sets: 3, reps: 15, calorieEstimate: 50 },
        },
      },
    ],
  },
  {
    id: 'hiit-home',
    name: 'HIIT入門',
    goal: 'fat_loss',
    location: 'home',
    estimatedMinutes: 15,
    exercises: [
      {
        id: 'hiit-burpee', name: 'バーピー(20秒)', sets: 1, durationSec: 20, calorieEstimate: 30,
        intensityVariants: {
          light: { id: 'hiit-burpee-l', name: 'ステップバーピー(20秒)', sets: 1, durationSec: 20, calorieEstimate: 20 },
          hard:  { id: 'hiit-burpee-h', name: 'バーピー+プッシュアップ(20秒)', sets: 1, durationSec: 20, calorieEstimate: 40 },
        },
      },
      {
        id: 'hiit-squat', name: 'ジャンプスクワット(20秒)', sets: 1, durationSec: 20, calorieEstimate: 25,
        intensityVariants: {
          light: { id: 'hiit-squat-l', name: 'スクワット(20秒)', sets: 1, durationSec: 20, calorieEstimate: 15 },
          hard:  { id: 'hiit-squat-h', name: 'ジャンプスクワット+ホールド(20秒)', sets: 1, durationSec: 20, calorieEstimate: 35 },
        },
      },
      {
        id: 'hiit-mountain', name: 'マウンテンクライマー(20秒)', sets: 1, durationSec: 20, calorieEstimate: 25,
        intensityVariants: {
          light: { id: 'hiit-mountain-l', name: 'スローマウンテンクライマー(20秒)', sets: 1, durationSec: 20, calorieEstimate: 15 },
          hard:  { id: 'hiit-mountain-h', name: 'マウンテンクライマー(高速20秒)', sets: 1, durationSec: 20, calorieEstimate: 35 },
        },
      },
    ],
  },
  {
    id: 'park-strength',
    name: '公園トレーニング',
    goal: 'strength',
    location: 'outdoor',
    estimatedMinutes: 25,
    exercises: [
      {
        id: 'pullup', name: '懸垂（鉄棒）', sets: 3, reps: 8, calorieEstimate: 40,
        intensityVariants: {
          light: { id: 'pullup-l', name: 'ぶら下がり→ゆっくり引き上げ', sets: 3, reps: 5, calorieEstimate: 25 },
          hard:  { id: 'pullup-h', name: 'ワイドグリップ懸垂', sets: 3, reps: 8, calorieEstimate: 50 },
        },
      },
      {
        id: 'dips', name: 'ディップス（ベンチ）', sets: 3, reps: 12, calorieEstimate: 35,
        intensityVariants: {
          light: { id: 'dips-l', name: 'ベンチプッシュ', sets: 3, reps: 10, calorieEstimate: 20 },
          hard:  { id: 'dips-h', name: 'ベンチディップス+足伸ばし', sets: 3, reps: 12, calorieEstimate: 45 },
        },
      },
      {
        id: 'sprint', name: 'ダッシュ', sets: 5, durationSec: 10, calorieEstimate: 30,
        intensityVariants: {
          light: { id: 'sprint-l', name: 'ジョギング', sets: 3, durationSec: 30, calorieEstimate: 20 },
          hard:  { id: 'sprint-h', name: 'ダッシュ(全力)', sets: 6, durationSec: 10, calorieEstimate: 40 },
        },
      },
      {
        id: 'pushup-park', name: 'プッシュアップ', sets: 3, reps: 15, calorieEstimate: 30,
        intensityVariants: {
          light: { id: 'pushup-park-l', name: 'ベンチプッシュアップ', sets: 3, reps: 12, calorieEstimate: 20 },
          hard:  { id: 'pushup-park-h', name: 'デクラインプッシュアップ', sets: 3, reps: 12, calorieEstimate: 40 },
        },
      },
    ],
  },
  {
    id: 'park-cardio',
    name: '公園ランサーキット',
    goal: 'fat_loss',
    location: 'outdoor',
    estimatedMinutes: 20,
    exercises: [
      {
        id: 'park-dash', name: 'ダッシュ×5本', sets: 5, durationSec: 15, calorieEstimate: 60,
        intensityVariants: {
          light: { id: 'park-dash-l', name: 'ジョギング×3本', sets: 3, durationSec: 30, calorieEstimate: 30 },
          hard:  { id: 'park-dash-h', name: '全力ダッシュ×7本', sets: 7, durationSec: 15, calorieEstimate: 80 },
        },
      },
      {
        id: 'park-burpee', name: 'バーピー', sets: 3, reps: 10, calorieEstimate: 50,
        intensityVariants: {
          light: { id: 'park-burpee-l', name: 'ステップバーピー', sets: 3, reps: 8, calorieEstimate: 35 },
          hard:  { id: 'park-burpee-h', name: 'バーピー+プッシュアップ', sets: 3, reps: 10, calorieEstimate: 65 },
        },
      },
      {
        id: 'park-lunge', name: 'ジャンプランジ', sets: 3, reps: 10, calorieEstimate: 40,
        intensityVariants: {
          light: { id: 'park-lunge-l', name: 'ウォーキングランジ', sets: 3, reps: 10, calorieEstimate: 25 },
          hard:  { id: 'park-lunge-h', name: 'ジャンプランジ(高速)', sets: 3, reps: 12, calorieEstimate: 55 },
        },
      },
    ],
  },
]

export function getTemplateById(id: string): MenuTemplate | undefined {
  return MENU_TEMPLATES.find(t => t.id === id)
}

export function filterTemplates(goal?: Goal, location?: Exclude<Location, 'both'>): MenuTemplate[] {
  return MENU_TEMPLATES.filter(t => {
    const goalMatch = !goal || t.goal === goal
    const locMatch = !location || t.location === location || t.location === 'both'
    return goalMatch && locMatch
  })
}
