# 筋トレ管理WEBアプリ Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** React + TypeScript + Vite + Tailwind CSS + PWA による筋トレ管理WEBアプリを実装する。localStorage のみでデータ永続化。

**Architecture:** 4画面 (今日/カレンダー/メニュー管理/実績) をボトムナビで切り替える SPA。Zustand ストア x4 で状態管理し、zustand/middleware の persist で localStorage に自動保存する。

**Tech Stack:** React 18, TypeScript, Vite, React Router v6, Zustand, Tailwind CSS v3, date-fns, @dnd-kit/core, vite-plugin-pwa, Vitest, @testing-library/react

---

## File Map

```
src/
  types/index.ts               - 全型定義
  data/presets.ts              - プリセットメニュー定義（静的）
  stores/
    menuStore.ts               - 週間プラン（WeeklyPlan）
    workoutStore.ts            - 日別完了ログ（WorkoutLog）
    settingsStore.ts           - アプリ設定（通知時刻・閾値）
    achievementStore.ts        - バッジ・ストリーク
  hooks/
    useToday.ts                - 今日のメニュー導出・完了操作
    useStreak.ts               - ストリーク計算
    useAchievements.ts         - バッジ解放ロジック
    useNotification.ts         - 通知許可・スケジューリング
  components/
    BottomNav.tsx              - ボトムナビゲーション
    ExerciseButton.tsx         - 種目完了ボタン（未/完了/実行中）
    ProgressBar.tsx            - 進捗バー
    IntensityToggle.tsx        - 弱/中/強トグル
    LocationToggle.tsx         - 自宅/屋外トグル
    CalendarGrid.tsx           - 月間カレンダーグリッド
    DayDetailSheet.tsx         - 日付タップ詳細ボトムシート
    BadgeGrid.tsx              - バッジグリッド
    WeeklyBar.tsx              - 週次棒グラフ
    MenuSelectSheet.tsx        - メニュー選択ボトムシート
  pages/
    TodayPage.tsx              - 今日画面
    CalendarPage.tsx           - カレンダー画面
    MenuPage.tsx               - メニュー管理画面
    AchievementsPage.tsx       - 実績画面
  App.tsx                      - Router + BottomNav
  main.tsx                     - エントリーポイント
tests/
  stores/
    menuStore.test.ts
    workoutStore.test.ts
    achievementStore.test.ts
  hooks/
    useToday.test.ts
    useStreak.test.ts
  components/
    ExerciseButton.test.tsx
    CalendarGrid.test.tsx
public/
  manifest.json                - PWA manifest
```

---

## Task 1: プロジェクトセットアップ

**Files:**
- Create: `package.json` (via vite scaffold)
- Create: `vite.config.ts`
- Create: `tailwind.config.js`
- Create: `postcss.config.js`
- Create: `tsconfig.json`
- Create: `src/main.tsx`
- Create: `src/index.css`
- Create: `public/manifest.json`

- [ ] **Step 1: Vite プロジェクト作成**

```bash
cd /c/Git/BuildApp
npm create vite@latest . -- --template react-ts
```

Expected: package.json, src/, public/ が生成される

- [ ] **Step 2: 依存パッケージインストール**

```bash
npm install react-router-dom zustand date-fns @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
npm install -D tailwindcss postcss autoprefixer vitest @testing-library/react @testing-library/user-event @testing-library/jest-dom jsdom vite-plugin-pwa
npx tailwindcss init -p
```

- [ ] **Step 3: tailwind.config.js を設定**

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: '#ff6b35',
        dark: '#1a1a2e',
        amber: '#f59e0b',
      },
    },
  },
  plugins: [],
}
```

- [ ] **Step 4: src/index.css を設定**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

- [ ] **Step 5: vite.config.ts を設定（PWA + テスト）**

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: '筋トレ管理',
        short_name: 'FitTrack',
        theme_color: '#ff6b35',
        background_color: '#ffffff',
        display: 'standalone',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
    }),
  ],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './tests/setup.ts',
  },
})
```

- [ ] **Step 6: tests/setup.ts 作成**

```ts
import '@testing-library/jest-dom'
```

- [ ] **Step 7: public/manifest.json 作成（vite-plugin-pwa が自動生成するが念のため）**

```json
{
  "name": "筋トレ管理",
  "short_name": "FitTrack",
  "start_url": "/",
  "display": "standalone",
  "theme_color": "#ff6b35",
  "background_color": "#ffffff"
}
```

- [ ] **Step 8: アイコン仮置き（png不要、SVGで代替）**

```bash
# public/ に 192x192 と 512x512 のダミー画像を配置
# 後で差し替え可。今はビルドが通ることを優先
```

- [ ] **Step 9: tsconfig.json の paths 確認（src/ エイリアス）**

`tsconfig.json` の `compilerOptions` に追加:
```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  }
}
```

`vite.config.ts` の `resolve.alias` にも追加:
```ts
resolve: {
  alias: { '@': '/src' },
},
```

- [ ] **Step 10: 動作確認**

```bash
npm run dev
```

Expected: http://localhost:5173 でデフォルトの Vite+React 画面が表示される

- [ ] **Step 11: コミット**

```bash
git add -A
git commit -m "feat: scaffold Vite+React+TS+Tailwind+PWA project"
```

---

## Task 2: 型定義

**Files:**
- Create: `src/types/index.ts`

- [ ] **Step 1: 型定義ファイル作成**

```ts
// src/types/index.ts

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
  notificationTime: string | null // "07:00"
  exerciseOverrides: Record<string, ExerciseIntensity>
}

export type WeeklyPlan = Record<DayOfWeek, DayPlan>

export interface DayLog {
  date: string // "2026-07-12"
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
  streakThreshold: number // 0.5 = 50% of exercises needed for "achieved"
}
```

- [ ] **Step 2: コミット**

```bash
git add src/types/index.ts
git commit -m "feat: add TypeScript type definitions"
```

---

## Task 3: プリセットメニューデータ

**Files:**
- Create: `src/data/presets.ts`
- Test: `tests/data/presets.test.ts`

- [ ] **Step 1: テスト作成**

```ts
// tests/data/presets.test.ts
import { describe, it, expect } from 'vitest'
import { MENU_TEMPLATES } from '@/data/presets'

describe('MENU_TEMPLATES', () => {
  it('全テンプレートは estimatedMinutes が 15-30 の範囲', () => {
    for (const t of MENU_TEMPLATES) {
      expect(t.estimatedMinutes).toBeGreaterThanOrEqual(15)
      expect(t.estimatedMinutes).toBeLessThanOrEqual(30)
    }
  })

  it('全テンプレートは exercises が 1 件以上', () => {
    for (const t of MENU_TEMPLATES) {
      expect(t.exercises.length).toBeGreaterThan(0)
    }
  })

  it('全 exercise は intensityVariants.light と hard を持つ', () => {
    for (const t of MENU_TEMPLATES) {
      for (const ex of t.exercises) {
        expect(ex.intensityVariants.light).toBeDefined()
        expect(ex.intensityVariants.hard).toBeDefined()
      }
    }
  })
})
```

- [ ] **Step 2: テスト実行（FAIL 確認）**

```bash
npx vitest run tests/data/presets.test.ts
```

Expected: FAIL — `@/data/presets` not found

- [ ] **Step 3: プリセットデータ実装**

```ts
// src/data/presets.ts
import type { MenuTemplate } from '@/types'

export const MENU_TEMPLATES: MenuTemplate[] = [
  {
    id: 'upper-home',
    name: '上半身トレーニング',
    goal: 'strength',
    location: 'home',
    estimatedMinutes: 25,
    exercises: [
      {
        id: 'pushup',
        name: 'プッシュアップ',
        sets: 3, reps: 15, calorieEstimate: 30,
        intensityVariants: {
          light: { id: 'pushup-l', name: '膝つきプッシュアップ', sets: 3, reps: 10, calorieEstimate: 20 },
          hard:  { id: 'pushup-h', name: 'ダイヤモンドプッシュアップ', sets: 3, reps: 12, calorieEstimate: 35 },
        },
      },
      {
        id: 'squat-upper',
        name: 'スクワット',
        sets: 3, reps: 20, calorieEstimate: 35,
        intensityVariants: {
          light: { id: 'squat-upper-l', name: 'チェアスクワット', sets: 3, reps: 15, calorieEstimate: 25 },
          hard:  { id: 'squat-upper-h', name: 'ジャンプスクワット', sets: 3, reps: 15, calorieEstimate: 45 },
        },
      },
      {
        id: 'plank',
        name: 'プランク',
        sets: 3, durationSec: 60, calorieEstimate: 25,
        intensityVariants: {
          light: { id: 'plank-l', name: '膝つきプランク', sets: 3, durationSec: 45, calorieEstimate: 15 },
          hard:  { id: 'plank-h', name: 'プランク+肩タップ', sets: 3, durationSec: 60, calorieEstimate: 30 },
        },
      },
      {
        id: 'mountain',
        name: 'マウンテンクライマー',
        sets: 3, durationSec: 30, calorieEstimate: 30,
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
        id: 'squat-lower',
        name: 'スクワット',
        sets: 3, reps: 20, calorieEstimate: 35,
        intensityVariants: {
          light: { id: 'squat-lower-l', name: 'チェアスクワット', sets: 3, reps: 15, calorieEstimate: 25 },
          hard:  { id: 'squat-lower-h', name: 'ジャンプスクワット', sets: 3, reps: 15, calorieEstimate: 45 },
        },
      },
      {
        id: 'lunge',
        name: 'ランジ',
        sets: 3, reps: 10, calorieEstimate: 30,
        intensityVariants: {
          light: { id: 'lunge-l', name: 'その場ランジ', sets: 3, reps: 8, calorieEstimate: 20 },
          hard:  { id: 'lunge-h', name: 'ジャンプランジ', sets: 3, reps: 10, calorieEstimate: 40 },
        },
      },
      {
        id: 'calf',
        name: 'カーフレイズ',
        sets: 3, reps: 20, calorieEstimate: 25,
        intensityVariants: {
          light: { id: 'calf-l', name: 'カーフレイズ(両足)', sets: 3, reps: 15, calorieEstimate: 15 },
          hard:  { id: 'calf-h', name: 'カーフレイズ(片足)', sets: 3, reps: 15, calorieEstimate: 30 },
        },
      },
      {
        id: 'glute',
        name: 'グルートブリッジ',
        sets: 3, reps: 15, calorieEstimate: 40,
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
        id: 'burpee',
        name: 'バーピー',
        sets: 3, reps: 10, calorieEstimate: 50,
        intensityVariants: {
          light: { id: 'burpee-l', name: 'ステップバーピー', sets: 3, reps: 8, calorieEstimate: 35 },
          hard:  { id: 'burpee-h', name: 'バーピー+プッシュアップ', sets: 3, reps: 10, calorieEstimate: 60 },
        },
      },
      {
        id: 'pushup-fb',
        name: 'プッシュアップ',
        sets: 3, reps: 15, calorieEstimate: 30,
        intensityVariants: {
          light: { id: 'pushup-fb-l', name: '膝つきプッシュアップ', sets: 3, reps: 10, calorieEstimate: 20 },
          hard:  { id: 'pushup-fb-h', name: 'ダイヤモンドプッシュアップ', sets: 3, reps: 12, calorieEstimate: 35 },
        },
      },
      {
        id: 'squat-fb',
        name: 'スクワット',
        sets: 3, reps: 20, calorieEstimate: 35,
        intensityVariants: {
          light: { id: 'squat-fb-l', name: 'チェアスクワット', sets: 3, reps: 15, calorieEstimate: 25 },
          hard:  { id: 'squat-fb-h', name: 'ジャンプスクワット', sets: 3, reps: 15, calorieEstimate: 45 },
        },
      },
      {
        id: 'plank-fb',
        name: 'プランク',
        sets: 3, durationSec: 60, calorieEstimate: 25,
        intensityVariants: {
          light: { id: 'plank-fb-l', name: '膝つきプランク', sets: 3, durationSec: 45, calorieEstimate: 15 },
          hard:  { id: 'plank-fb-h', name: 'プランク+肩タップ', sets: 3, durationSec: 60, calorieEstimate: 30 },
        },
      },
      {
        id: 'jumpjack',
        name: 'ジャンピングジャック',
        sets: 3, reps: 30, calorieEstimate: 30,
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
        id: 'plank-core',
        name: 'プランク',
        sets: 3, durationSec: 60, calorieEstimate: 20,
        intensityVariants: {
          light: { id: 'plank-core-l', name: '膝つきプランク', sets: 3, durationSec: 45, calorieEstimate: 12 },
          hard:  { id: 'plank-core-h', name: 'プランク+肩タップ', sets: 3, durationSec: 60, calorieEstimate: 25 },
        },
      },
      {
        id: 'side-plank',
        name: 'サイドプランク',
        sets: 2, durationSec: 30, calorieEstimate: 15,
        intensityVariants: {
          light: { id: 'side-plank-l', name: '膝つきサイドプランク', sets: 2, durationSec: 20, calorieEstimate: 10 },
          hard:  { id: 'side-plank-h', name: 'サイドプランク+足上げ', sets: 2, durationSec: 30, calorieEstimate: 20 },
        },
      },
      {
        id: 'bridge',
        name: 'ブリッジ',
        sets: 3, reps: 15, calorieEstimate: 15,
        intensityVariants: {
          light: { id: 'bridge-l', name: 'ヒップリフト(保持)', sets: 3, reps: 12, calorieEstimate: 10 },
          hard:  { id: 'bridge-h', name: '片足ブリッジ', sets: 3, reps: 12, calorieEstimate: 20 },
        },
      },
      {
        id: 'stretch',
        name: '全身ストレッチ',
        sets: 1, durationSec: 120, calorieEstimate: 10,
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
        id: 'jj-cardio',
        name: 'ジャンピングジャック',
        sets: 4, reps: 30, calorieEstimate: 40,
        intensityVariants: {
          light: { id: 'jj-cardio-l', name: 'ステップジャック', sets: 4, reps: 20, calorieEstimate: 25 },
          hard:  { id: 'jj-cardio-h', name: 'ジャンピングジャック(高速)', sets: 4, reps: 40, calorieEstimate: 55 },
        },
      },
      {
        id: 'burpee-cardio',
        name: 'バーピー',
        sets: 3, reps: 10, calorieEstimate: 50,
        intensityVariants: {
          light: { id: 'burpee-cardio-l', name: 'ステップバーピー', sets: 3, reps: 8, calorieEstimate: 35 },
          hard:  { id: 'burpee-cardio-h', name: 'バーピー+プッシュアップ', sets: 3, reps: 10, calorieEstimate: 65 },
        },
      },
      {
        id: 'mountain-cardio',
        name: 'マウンテンクライマー',
        sets: 3, durationSec: 30, calorieEstimate: 45,
        intensityVariants: {
          light: { id: 'mountain-cardio-l', name: 'スローマウンテンクライマー', sets: 3, durationSec: 30, calorieEstimate: 30 },
          hard:  { id: 'mountain-cardio-h', name: 'マウンテンクライマー(高速)', sets: 3, durationSec: 45, calorieEstimate: 60 },
        },
      },
      {
        id: 'highknee',
        name: 'ハイニー',
        sets: 3, durationSec: 30, calorieEstimate: 45,
        intensityVariants: {
          light: { id: 'highknee-l', name: 'マーチング', sets: 3, durationSec: 30, calorieEstimate: 25 },
          hard:  { id: 'highknee-h', name: 'ハイニー(高速)', sets: 3, durationSec: 45, calorieEstimate: 60 },
        },
      },
      {
        id: 'squat-cardio',
        name: 'スクワット',
        sets: 3, reps: 20, calorieEstimate: 35,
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
        id: 'hiit-burpee',
        name: 'バーピー(20秒)',
        sets: 1, durationSec: 20, calorieEstimate: 30,
        intensityVariants: {
          light: { id: 'hiit-burpee-l', name: 'ステップバーピー(20秒)', sets: 1, durationSec: 20, calorieEstimate: 20 },
          hard:  { id: 'hiit-burpee-h', name: 'バーピー+プッシュアップ(20秒)', sets: 1, durationSec: 20, calorieEstimate: 40 },
        },
      },
      {
        id: 'hiit-squat',
        name: 'ジャンプスクワット(20秒)',
        sets: 1, durationSec: 20, calorieEstimate: 25,
        intensityVariants: {
          light: { id: 'hiit-squat-l', name: 'スクワット(20秒)', sets: 1, durationSec: 20, calorieEstimate: 15 },
          hard:  { id: 'hiit-squat-h', name: 'ジャンプスクワット+ホールド(20秒)', sets: 1, durationSec: 20, calorieEstimate: 35 },
        },
      },
      {
        id: 'hiit-mountain',
        name: 'マウンテンクライマー(20秒)',
        sets: 1, durationSec: 20, calorieEstimate: 25,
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
        id: 'pullup',
        name: '懸垂（鉄棒）',
        sets: 3, reps: 8, calorieEstimate: 40,
        intensityVariants: {
          light: { id: 'pullup-l', name: 'ぶら下がり→ゆっくり引き上げ', sets: 3, reps: 5, calorieEstimate: 25 },
          hard:  { id: 'pullup-h', name: 'ワイドグリップ懸垂', sets: 3, reps: 8, calorieEstimate: 50 },
        },
      },
      {
        id: 'dips',
        name: 'ディップス（ベンチ）',
        sets: 3, reps: 12, calorieEstimate: 35,
        intensityVariants: {
          light: { id: 'dips-l', name: 'ベンチプッシュ', sets: 3, reps: 10, calorieEstimate: 20 },
          hard:  { id: 'dips-h', name: 'ベンチディップス+足伸ばし', sets: 3, reps: 12, calorieEstimate: 45 },
        },
      },
      {
        id: 'sprint',
        name: 'ダッシュ',
        sets: 5, durationSec: 10, calorieEstimate: 30,
        intensityVariants: {
          light: { id: 'sprint-l', name: 'ジョギング', sets: 3, durationSec: 30, calorieEstimate: 20 },
          hard:  { id: 'sprint-h', name: 'ダッシュ(全力)', sets: 6, durationSec: 10, calorieEstimate: 40 },
        },
      },
      {
        id: 'pushup-park',
        name: 'プッシュアップ',
        sets: 3, reps: 15, calorieEstimate: 30,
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
        id: 'park-dash',
        name: 'ダッシュ×5本',
        sets: 5, durationSec: 15, calorieEstimate: 60,
        intensityVariants: {
          light: { id: 'park-dash-l', name: 'ジョギング×3本', sets: 3, durationSec: 30, calorieEstimate: 30 },
          hard:  { id: 'park-dash-h', name: '全力ダッシュ×7本', sets: 7, durationSec: 15, calorieEstimate: 80 },
        },
      },
      {
        id: 'park-burpee',
        name: 'バーピー',
        sets: 3, reps: 10, calorieEstimate: 50,
        intensityVariants: {
          light: { id: 'park-burpee-l', name: 'ステップバーピー', sets: 3, reps: 8, calorieEstimate: 35 },
          hard:  { id: 'park-burpee-h', name: 'バーピー+プッシュアップ', sets: 3, reps: 10, calorieEstimate: 65 },
        },
      },
      {
        id: 'park-lunge',
        name: 'ジャンプランジ',
        sets: 3, reps: 10, calorieEstimate: 40,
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
```

- [ ] **Step 4: テスト実行（PASS 確認）**

```bash
npx vitest run tests/data/presets.test.ts
```

Expected: 3 tests PASS

- [ ] **Step 5: コミット**

```bash
git add src/data/presets.ts tests/data/presets.test.ts
git commit -m "feat: add preset menu templates with intensity variants"
```

---

## Task 4: Zustand ストア

**Files:**
- Create: `src/stores/menuStore.ts`
- Create: `src/stores/workoutStore.ts`
- Create: `src/stores/settingsStore.ts`
- Create: `src/stores/achievementStore.ts`
- Test: `tests/stores/menuStore.test.ts`
- Test: `tests/stores/workoutStore.test.ts`

- [ ] **Step 1: menuStore テスト作成**

```ts
// tests/stores/menuStore.test.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { useMenuStore } from '@/stores/menuStore'
import { act, renderHook } from '@testing-library/react'

describe('menuStore', () => {
  beforeEach(() => {
    useMenuStore.setState(useMenuStore.getInitialState())
  })

  it('setDayPlan で指定曜日のプランが更新される', () => {
    const { result } = renderHook(() => useMenuStore())
    act(() => {
      result.current.setDayPlan('mon', {
        menuTemplateId: 'upper-home',
        intensity: 'medium',
        location: 'home',
        notificationTime: null,
        exerciseOverrides: {},
      })
    })
    expect(result.current.weeklyPlan.mon.menuTemplateId).toBe('upper-home')
  })

  it('setExerciseOverride で種目個別強度が上書きされる', () => {
    const { result } = renderHook(() => useMenuStore())
    act(() => {
      result.current.setDayPlan('mon', {
        menuTemplateId: 'upper-home',
        intensity: 'medium',
        location: 'home',
        notificationTime: null,
        exerciseOverrides: {},
      })
      result.current.setExerciseOverride('mon', 'pushup', 'light')
    })
    expect(result.current.weeklyPlan.mon.exerciseOverrides['pushup']).toBe('light')
  })
})
```

- [ ] **Step 2: テスト実行（FAIL 確認）**

```bash
npx vitest run tests/stores/menuStore.test.ts
```

Expected: FAIL — module not found

- [ ] **Step 3: menuStore 実装**

```ts
// src/stores/menuStore.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { WeeklyPlan, DayOfWeek, DayPlan, ExerciseIntensity } from '@/types'

const DEFAULT_DAY_PLAN: DayPlan = {
  menuTemplateId: null,
  intensity: 'medium',
  location: 'home',
  notificationTime: null,
  exerciseOverrides: {},
}

const DEFAULT_WEEKLY_PLAN: WeeklyPlan = {
  mon: DEFAULT_DAY_PLAN,
  tue: DEFAULT_DAY_PLAN,
  wed: DEFAULT_DAY_PLAN,
  thu: DEFAULT_DAY_PLAN,
  fri: DEFAULT_DAY_PLAN,
  sat: DEFAULT_DAY_PLAN,
  sun: DEFAULT_DAY_PLAN,
}

interface MenuStoreState {
  weeklyPlan: WeeklyPlan
  setDayPlan: (day: DayOfWeek, plan: DayPlan) => void
  setExerciseOverride: (day: DayOfWeek, exerciseId: string, intensity: ExerciseIntensity) => void
  clearExerciseOverride: (day: DayOfWeek, exerciseId: string) => void
}

export const useMenuStore = create<MenuStoreState>()(
  persist(
    (set) => ({
      weeklyPlan: DEFAULT_WEEKLY_PLAN,
      setDayPlan: (day, plan) =>
        set(s => ({ weeklyPlan: { ...s.weeklyPlan, [day]: plan } })),
      setExerciseOverride: (day, exerciseId, intensity) =>
        set(s => ({
          weeklyPlan: {
            ...s.weeklyPlan,
            [day]: {
              ...s.weeklyPlan[day],
              exerciseOverrides: { ...s.weeklyPlan[day].exerciseOverrides, [exerciseId]: intensity },
            },
          },
        })),
      clearExerciseOverride: (day, exerciseId) =>
        set(s => {
          const overrides = { ...s.weeklyPlan[day].exerciseOverrides }
          delete overrides[exerciseId]
          return { weeklyPlan: { ...s.weeklyPlan, [day]: { ...s.weeklyPlan[day], exerciseOverrides: overrides } } }
        }),
    }),
    { name: 'menu-store' }
  )
)

// for testing reset
;(useMenuStore as any).getInitialState = () => ({
  weeklyPlan: DEFAULT_WEEKLY_PLAN,
})
```

- [ ] **Step 4: workoutStore テスト作成**

```ts
// tests/stores/workoutStore.test.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { useWorkoutStore } from '@/stores/workoutStore'
import { act, renderHook } from '@testing-library/react'

describe('workoutStore', () => {
  beforeEach(() => {
    useWorkoutStore.setState({ logs: {} })
  })

  it('toggleExercise で種目が完了リストに追加される', () => {
    const { result } = renderHook(() => useWorkoutStore())
    act(() => {
      result.current.toggleExercise('2026-07-12', 'pushup', 'upper-home')
    })
    expect(result.current.logs['2026-07-12'].completedExerciseIds).toContain('pushup')
  })

  it('toggleExercise で完了済み種目は削除される', () => {
    const { result } = renderHook(() => useWorkoutStore())
    act(() => {
      result.current.toggleExercise('2026-07-12', 'pushup', 'upper-home')
      result.current.toggleExercise('2026-07-12', 'pushup', 'upper-home')
    })
    expect(result.current.logs['2026-07-12'].completedExerciseIds).not.toContain('pushup')
  })

  it('getLog は存在しない日付で undefined を返す', () => {
    const { result } = renderHook(() => useWorkoutStore())
    expect(result.current.getLog('2026-01-01')).toBeUndefined()
  })
})
```

- [ ] **Step 5: workoutStore 実装**

```ts
// src/stores/workoutStore.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { WorkoutLog, DayLog } from '@/types'

interface WorkoutStoreState {
  logs: WorkoutLog
  toggleExercise: (date: string, exerciseId: string, menuTemplateId: string) => void
  getLog: (date: string) => DayLog | undefined
  setDayCalories: (date: string, calories: number) => void
}

export const useWorkoutStore = create<WorkoutStoreState>()(
  persist(
    (set, get) => ({
      logs: {},
      getLog: (date) => get().logs[date],
      toggleExercise: (date, exerciseId, menuTemplateId) =>
        set(s => {
          const existing = s.logs[date]
          const ids = existing?.completedExerciseIds ?? []
          const isCompleted = ids.includes(exerciseId)
          const newIds = isCompleted ? ids.filter(id => id !== exerciseId) : [...ids, exerciseId]
          return {
            logs: {
              ...s.logs,
              [date]: {
                date,
                menuTemplateId,
                completedExerciseIds: newIds,
                totalCalories: existing?.totalCalories ?? 0,
                completedAt: existing?.completedAt ?? null,
              },
            },
          }
        }),
      setDayCalories: (date, calories) =>
        set(s => ({
          logs: {
            ...s.logs,
            [date]: { ...s.logs[date], totalCalories: calories },
          },
        })),
    }),
    { name: 'workout-store' }
  )
)
```

- [ ] **Step 6: settingsStore 実装**

```ts
// src/stores/settingsStore.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AppSettings } from '@/types'

interface SettingsStoreState extends AppSettings {
  update: (partial: Partial<AppSettings>) => void
}

export const useSettingsStore = create<SettingsStoreState>()(
  persist(
    (set) => ({
      defaultLocation: 'home',
      defaultIntensity: 'medium',
      streakThreshold: 0.5,
      update: (partial) => set(s => ({ ...s, ...partial })),
    }),
    { name: 'settings-store' }
  )
)
```

- [ ] **Step 7: achievementStore 実装（バッジ定義含む）**

```ts
// src/stores/achievementStore.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Badge } from '@/types'

const INITIAL_BADGES: Badge[] = [
  { id: 'streak-3',   name: '3日連続',    emoji: '🔥', description: '3日連続達成',          unlockedAt: null },
  { id: 'streak-7',   name: '7日連続',    emoji: '⚡', description: '7日連続達成',          unlockedAt: null },
  { id: 'streak-14',  name: '14日連続',   emoji: '🌟', description: '14日連続達成',         unlockedAt: null },
  { id: 'total-30',   name: '30日達成',   emoji: '🏆', description: '累計30日達成',         unlockedAt: null },
  { id: 'hard-mode',  name: '強度アップ', emoji: '💪', description: '種目を強に切り替えて完了', unlockedAt: null },
  { id: 'early-bird', name: '早朝の鷹',   emoji: '🦅', description: '7時前に全完了',        unlockedAt: null },
  { id: 'comeback',   name: '復活！',     emoji: '🔄', description: '3日以上休んで再開',    unlockedAt: null },
  { id: 'perfect-10', name: 'パーフェクト×10', emoji: '💯', description: '全種完了を10回', unlockedAt: null },
]

interface AchievementStoreState {
  badges: Badge[]
  currentStreak: number
  longestStreak: number
  totalCompletedDays: number
  totalCalories: number
  unlockBadge: (id: string) => void
  setStreak: (current: number, longest: number) => void
  incrementTotal: (calories: number) => void
}

export const useAchievementStore = create<AchievementStoreState>()(
  persist(
    (set) => ({
      badges: INITIAL_BADGES,
      currentStreak: 0,
      longestStreak: 0,
      totalCompletedDays: 0,
      totalCalories: 0,
      unlockBadge: (id) =>
        set(s => ({
          badges: s.badges.map(b =>
            b.id === id && !b.unlockedAt ? { ...b, unlockedAt: new Date().toISOString() } : b
          ),
        })),
      setStreak: (current, longest) => set({ currentStreak: current, longestStreak: longest }),
      incrementTotal: (calories) =>
        set(s => ({
          totalCompletedDays: s.totalCompletedDays + 1,
          totalCalories: s.totalCalories + calories,
        })),
    }),
    { name: 'achievement-store' }
  )
)
```

- [ ] **Step 8: テスト実行（PASS 確認）**

```bash
npx vitest run tests/stores/
```

Expected: 5 tests PASS

- [ ] **Step 9: コミット**

```bash
git add src/stores/ tests/stores/
git commit -m "feat: add Zustand stores for menu, workout, settings, achievements"
```

---

## Task 5: カスタムフック

**Files:**
- Create: `src/hooks/useToday.ts`
- Create: `src/hooks/useStreak.ts`
- Create: `src/hooks/useAchievements.ts`
- Test: `tests/hooks/useToday.test.ts`
- Test: `tests/hooks/useStreak.test.ts`

- [ ] **Step 1: useStreak テスト作成**

```ts
// tests/hooks/useStreak.test.ts
import { describe, it, expect } from 'vitest'
import { calcStreak } from '@/hooks/useStreak'

describe('calcStreak', () => {
  it('連続した日付でストリークが正しく計算される', () => {
    const logs: Record<string, { completedExerciseIds: string[] }> = {
      '2026-07-10': { completedExerciseIds: ['a', 'b'] },
      '2026-07-11': { completedExerciseIds: ['a'] },
      '2026-07-12': { completedExerciseIds: ['a', 'b'] },
    }
    const templateExerciseCounts: Record<string, number> = {}
    const { current } = calcStreak(logs, '2026-07-12', 0, templateExerciseCounts)
    expect(current).toBe(3)
  })

  it('途切れた日付でストリークが1になる', () => {
    const logs: Record<string, { completedExerciseIds: string[] }> = {
      '2026-07-10': { completedExerciseIds: ['a'] },
      '2026-07-12': { completedExerciseIds: ['a'] },
    }
    const { current } = calcStreak(logs, '2026-07-12', 0, {})
    expect(current).toBe(1)
  })

  it('ログなしでストリークが0', () => {
    const { current } = calcStreak({}, '2026-07-12', 0, {})
    expect(current).toBe(0)
  })
})
```

- [ ] **Step 2: テスト実行（FAIL 確認）**

```bash
npx vitest run tests/hooks/useStreak.test.ts
```

- [ ] **Step 3: useStreak 実装**

```ts
// src/hooks/useStreak.ts
import { subDays, format } from 'date-fns'
import { useWorkoutStore } from '@/stores/workoutStore'
import { useAchievementStore } from '@/stores/achievementStore'

export function calcStreak(
  logs: Record<string, { completedExerciseIds: string[] }>,
  today: string,
  threshold: number,
  templateExerciseCounts: Record<string, number>
): { current: number; longest: number } {
  let current = 0
  let date = new Date(today)

  while (true) {
    const key = format(date, 'yyyy-MM-dd')
    const log = logs[key]
    if (!log || log.completedExerciseIds.length === 0) break
    const total = templateExerciseCounts[key] ?? 1
    const ratio = log.completedExerciseIds.length / total
    if (threshold > 0 && ratio < threshold) break
    current++
    date = subDays(date, 1)
  }

  return { current, longest: current }
}

export function useStreak() {
  const logs = useWorkoutStore(s => s.logs)
  const { currentStreak, longestStreak, setStreak } = useAchievementStore()
  const today = format(new Date(), 'yyyy-MM-dd')
  const { current } = calcStreak(logs, today, 0, {})
  const longest = Math.max(current, longestStreak)
  return { currentStreak: current, longestStreak: longest }
}
```

- [ ] **Step 4: useToday 実装**

```ts
// src/hooks/useToday.ts
import { format } from 'date-fns'
import { useMemo } from 'react'
import { useMenuStore } from '@/stores/menuStore'
import { useWorkoutStore } from '@/stores/workoutStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { getTemplateById } from '@/data/presets'
import type { ExerciseVariant, ExerciseIntensity } from '@/types'

const DAY_MAP: Record<number, string> = {
  0: 'sun', 1: 'mon', 2: 'tue', 3: 'wed', 4: 'thu', 5: 'fri', 6: 'sat',
}

export function useToday(dateStr?: string) {
  const today = dateStr ?? format(new Date(), 'yyyy-MM-dd')
  const dayKey = DAY_MAP[new Date(today).getDay()] as any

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
    .filter(ex => completedIds.includes(ex.id))
    .reduce((sum, ex) => sum + ex.calorieEstimate, 0)

  const isAllCompleted = resolvedExercises.length > 0 && resolvedExercises.every(ex => completedIds.includes(ex.id))

  return {
    today,
    dayPlan,
    template,
    resolvedExercises,
    completedIds,
    totalCalories,
    estimatedCalories: resolvedExercises.reduce((s, e) => s + e.calorieEstimate, 0),
    isAllCompleted,
    toggle: (exerciseId: string) => {
      if (template) toggleExercise(today, exerciseId, template.id)
    },
  }
}
```

- [ ] **Step 5: テスト実行（PASS 確認）**

```bash
npx vitest run tests/hooks/
```

Expected: 3 tests PASS

- [ ] **Step 6: コミット**

```bash
git add src/hooks/ tests/hooks/
git commit -m "feat: add useToday and useStreak hooks"
```

---

## Task 6: App ルーティング + ボトムナビ

**Files:**
- Create: `src/components/BottomNav.tsx`
- Modify: `src/App.tsx`
- Modify: `src/main.tsx`

- [ ] **Step 1: main.tsx 設定**

```tsx
// src/main.tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
)
```

- [ ] **Step 2: BottomNav.tsx 実装**

```tsx
// src/components/BottomNav.tsx
import { NavLink } from 'react-router-dom'

const NAV_ITEMS = [
  { to: '/',             label: '今日',      emoji: '🏃' },
  { to: '/calendar',    label: 'カレンダー', emoji: '📅' },
  { to: '/menu',        label: 'メニュー',   emoji: '📋' },
  { to: '/achievements', label: '実績',      emoji: '🏆' },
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
```

- [ ] **Step 3: App.tsx 実装**

```tsx
// src/App.tsx
import { Routes, Route } from 'react-router-dom'
import { BottomNav } from './components/BottomNav'
import { TodayPage } from './pages/TodayPage'
import { CalendarPage } from './pages/CalendarPage'
import { MenuPage } from './pages/MenuPage'
import { AchievementsPage } from './pages/AchievementsPage'

export default function App() {
  return (
    <div className="min-h-screen bg-gray-100 max-w-md mx-auto relative">
      <main className="pb-20">
        <Routes>
          <Route path="/"             element={<TodayPage />} />
          <Route path="/calendar"     element={<CalendarPage />} />
          <Route path="/menu"         element={<MenuPage />} />
          <Route path="/achievements" element={<AchievementsPage />} />
        </Routes>
      </main>
      <BottomNav />
    </div>
  )
}
```

- [ ] **Step 4: 各ページのスタブ作成**

```tsx
// src/pages/TodayPage.tsx
export function TodayPage() { return <div className="p-4">今日</div> }

// src/pages/CalendarPage.tsx
export function CalendarPage() { return <div className="p-4">カレンダー</div> }

// src/pages/MenuPage.tsx
export function MenuPage() { return <div className="p-4">メニュー</div> }

// src/pages/AchievementsPage.tsx
export function AchievementsPage() { return <div className="p-4">実績</div> }
```

- [ ] **Step 5: 動作確認**

```bash
npm run dev
```

Expected: 4画面がボトムナビで切り替わる

- [ ] **Step 6: コミット**

```bash
git add src/
git commit -m "feat: add React Router + BottomNav layout"
```

---

## Task 7: 共通UIコンポーネント

**Files:**
- Create: `src/components/ExerciseButton.tsx`
- Create: `src/components/ProgressBar.tsx`
- Create: `src/components/IntensityToggle.tsx`
- Create: `src/components/LocationToggle.tsx`
- Test: `tests/components/ExerciseButton.test.tsx`

- [ ] **Step 1: ExerciseButton テスト作成**

```tsx
// tests/components/ExerciseButton.test.tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ExerciseButton } from '@/components/ExerciseButton'

const EXERCISE = {
  id: 'pushup', name: 'プッシュアップ',
  sets: 3, reps: 15, calorieEstimate: 30, baseId: 'pushup'
}

describe('ExerciseButton', () => {
  it('未完了状態でグレーボタンを表示', () => {
    render(<ExerciseButton exercise={EXERCISE} isCompleted={false} onToggle={vi.fn()} />)
    expect(screen.getByRole('button', { name: /完了/ })).toBeInTheDocument()
  })

  it('完了状態で緑ボタンを表示', () => {
    render(<ExerciseButton exercise={EXERCISE} isCompleted={true} onToggle={vi.fn()} />)
    const btn = screen.getByRole('button')
    expect(btn).toHaveClass('bg-green-500')
  })

  it('タップで onToggle が呼ばれる', async () => {
    const onToggle = vi.fn()
    render(<ExerciseButton exercise={EXERCISE} isCompleted={false} onToggle={onToggle} />)
    await userEvent.click(screen.getByRole('button'))
    expect(onToggle).toHaveBeenCalledWith('pushup')
  })
})
```

- [ ] **Step 2: テスト実行（FAIL 確認）**

```bash
npx vitest run tests/components/ExerciseButton.test.tsx
```

- [ ] **Step 3: ExerciseButton 実装**

```tsx
// src/components/ExerciseButton.tsx
import type { ExerciseVariant } from '@/types'

interface Props {
  exercise: ExerciseVariant & { baseId: string }
  isCompleted: boolean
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

export function ExerciseButton({ exercise, isCompleted, onToggle }: Props) {
  return (
    <div className={`rounded-xl p-3.5 flex items-center gap-3 transition-all
      ${isCompleted ? 'bg-green-50 opacity-70' : 'bg-white shadow-sm'}`}>
      <div className="flex-1 min-w-0">
        <p className={`font-semibold text-sm ${isCompleted ? 'line-through text-green-700' : 'text-gray-900'}`}>
          {exercise.name}
        </p>
        <p className={`text-xs mt-0.5 ${isCompleted ? 'text-green-500' : 'text-gray-400'}`}>
          {formatDetail(exercise)}
        </p>
      </div>
      <button
        onClick={() => onToggle(exercise.id)}
        className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors
          ${isCompleted
            ? 'bg-green-500 text-white'
            : 'bg-gray-100 text-gray-400 hover:bg-brand hover:text-white'
          }`}
      >
        {isCompleted ? '✓ 完了' : '完了'}
      </button>
    </div>
  )
}
```

- [ ] **Step 4: ProgressBar 実装**

```tsx
// src/components/ProgressBar.tsx
interface Props { completed: number; total: number }

export function ProgressBar({ completed, total }: Props) {
  const pct = total === 0 ? 0 : Math.round((completed / total) * 100)
  return (
    <div>
      <div className="flex justify-between text-xs text-gray-400 mb-1">
        <span>進捗</span>
        <span>{completed} / {total} 完了</span>
      </div>
      <div className="h-1.5 bg-gray-200 rounded-full">
        <div
          className="h-1.5 bg-brand rounded-full transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}
```

- [ ] **Step 5: IntensityToggle 実装**

```tsx
// src/components/IntensityToggle.tsx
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
```

- [ ] **Step 6: LocationToggle 実装**

```tsx
// src/components/LocationToggle.tsx
import type { Location } from '@/types'

type LocOption = Exclude<Location, 'both'>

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
```

- [ ] **Step 7: テスト実行（PASS 確認）**

```bash
npx vitest run tests/components/
```

Expected: 3 tests PASS

- [ ] **Step 8: コミット**

```bash
git add src/components/ tests/components/
git commit -m "feat: add ExerciseButton, ProgressBar, IntensityToggle, LocationToggle"
```

---

## Task 8: 今日の画面（TodayPage）

**Files:**
- Modify: `src/pages/TodayPage.tsx`

- [ ] **Step 1: TodayPage 実装**

```tsx
// src/pages/TodayPage.tsx
import { useState } from 'react'
import { format } from 'date-fns'
import { ja } from 'date-fns/locale'
import { useToday } from '@/hooks/useToday'
import { useStreak } from '@/hooks/useStreak'
import { useMenuStore } from '@/stores/menuStore'
import { ExerciseButton } from '@/components/ExerciseButton'
import { ProgressBar } from '@/components/ProgressBar'
import { IntensityToggle } from '@/components/IntensityToggle'
import { LocationToggle } from '@/components/LocationToggle'
import type { ExerciseIntensity, DayOfWeek } from '@/types'

const DAY_MAP: Record<number, DayOfWeek> = {
  0: 'sun', 1: 'mon', 2: 'tue', 3: 'wed', 4: 'thu', 5: 'fri', 6: 'sat',
}

export function TodayPage() {
  const [showCelebration, setShowCelebration] = useState(false)
  const { today, dayPlan, template, resolvedExercises, completedIds, totalCalories, estimatedCalories, isAllCompleted, toggle } = useToday()
  const { currentStreak } = useStreak()
  const { setDayPlan } = useMenuStore()
  const dayKey = DAY_MAP[new Date().getDay()]

  const dateLabel = format(new Date(), 'yyyy年M月d日(E)', { locale: ja })

  const handleToggle = (id: string) => {
    toggle(id)
    if (!isAllCompleted && resolvedExercises.filter(e => completedIds.includes(e.id)).length + 1 === resolvedExercises.length) {
      setShowCelebration(true)
    }
  }

  const updateIntensity = (v: ExerciseIntensity) => {
    setDayPlan(dayKey, { ...dayPlan, intensity: v })
  }

  const updateLocation = (v: 'home' | 'outdoor') => {
    setDayPlan(dayKey, { ...dayPlan, location: v })
  }

  if (!template) {
    return (
      <div className="p-4 text-center mt-20">
        <p className="text-gray-500 text-lg">今日は休息日です 😴</p>
        <p className="text-gray-400 text-sm mt-2">メニュー画面から追加できます</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white px-4 py-3 flex justify-between items-center border-b border-gray-100">
        <div>
          <p className="text-xs text-gray-400">{dateLabel}</p>
          <h1 className="font-bold text-lg text-dark">{template.name}</h1>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-400">推定</p>
          <p className="font-bold text-sm text-brand">{estimatedCalories} kcal / {template.estimatedMinutes}分</p>
        </div>
      </div>

      {/* Toggles */}
      <div className="bg-white px-4 pb-3 flex gap-2 border-b border-gray-100">
        <div className="flex-1">
          <LocationToggle value={dayPlan.location} onChange={updateLocation} />
        </div>
        <div className="flex-1">
          <IntensityToggle value={dayPlan.intensity} onChange={updateIntensity} />
        </div>
      </div>

      {/* Progress */}
      <div className="bg-white px-4 py-2 border-b border-gray-100">
        <ProgressBar completed={completedIds.length} total={resolvedExercises.length} />
      </div>

      {/* Exercise list */}
      <div className="p-3 flex flex-col gap-2">
        {resolvedExercises.map(ex => (
          <ExerciseButton
            key={ex.id}
            exercise={ex}
            isCompleted={completedIds.includes(ex.id)}
            onToggle={handleToggle}
          />
        ))}
      </div>

      {/* Calories earned */}
      {completedIds.length > 0 && (
        <div className="mx-3 mb-3 bg-white rounded-xl p-3 text-center text-sm text-gray-500">
          現在の消費カロリー: <span className="font-bold text-brand">{totalCalories} kcal</span>
        </div>
      )}

      {/* Streak banner */}
      <div className="mx-3 mb-4 bg-gradient-to-r from-dark to-gray-800 rounded-xl px-4 py-3 flex justify-between items-center text-white">
        <span>🔥 <strong>{currentStreak}日</strong> 連続達成中</span>
        <span className="text-xs opacity-75">頑張れ！</span>
      </div>

      {/* Forgiveness message */}
      <div className="mx-3 mb-4 bg-white rounded-xl p-3 text-center text-xs text-gray-400">
        できなかった日があっても大丈夫。また明日から再スタートできます 💪
      </div>

      {/* Celebration overlay */}
      {showCelebration && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={() => setShowCelebration(false)}
        >
          <div className="bg-gradient-to-br from-brand to-orange-300 rounded-2xl p-8 mx-6 text-white text-center shadow-2xl">
            <div className="text-5xl mb-3">🎉</div>
            <h2 className="text-xl font-black mb-1">今日のメニュー完了！</h2>
            <p className="text-sm opacity-90">消費カロリー: {estimatedCalories} kcal</p>
            {currentStreak > 0 && <p className="text-sm opacity-90">🔥 {currentStreak + 1}日連続達成！</p>}
            <button className="mt-4 bg-white text-brand font-bold px-6 py-2 rounded-xl">
              閉じる
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: 動作確認（メニュー未設定のため休息日表示になることを確認）**

```bash
npm run dev
```

Expected: 今日画面に「今日は休息日です」表示

- [ ] **Step 3: コミット**

```bash
git add src/pages/TodayPage.tsx
git commit -m "feat: implement TodayPage with exercise completion buttons"
```

---

## Task 9: カレンダーコンポーネント + 画面

**Files:**
- Create: `src/components/CalendarGrid.tsx`
- Create: `src/components/DayDetailSheet.tsx`
- Modify: `src/pages/CalendarPage.tsx`
- Test: `tests/components/CalendarGrid.test.tsx`

- [ ] **Step 1: CalendarGrid テスト作成**

```tsx
// tests/components/CalendarGrid.test.tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { CalendarGrid } from '@/components/CalendarGrid'

const mockLogs = {
  '2026-07-08': { completedExerciseIds: ['a', 'b'], totalCalories: 100, date: '2026-07-08', menuTemplateId: 'x', completedAt: null },
  '2026-07-09': { completedExerciseIds: ['a'], totalCalories: 50, date: '2026-07-09', menuTemplateId: 'x', completedAt: null },
}

describe('CalendarGrid', () => {
  it('月のタイトルが表示される', () => {
    render(<CalendarGrid year={2026} month={6} logs={mockLogs} templateExerciseCounts={{}} onSelectDate={vi.fn()} today="2026-07-12" />)
    expect(screen.getByText(/7月/)).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: テスト実行（FAIL 確認）**

```bash
npx vitest run tests/components/CalendarGrid.test.tsx
```

- [ ] **Step 3: CalendarGrid 実装**

```tsx
// src/components/CalendarGrid.tsx
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay } from 'date-fns'
import type { DayLog } from '@/types'

type DayStatus = 'full' | 'partial' | 'skip' | 'future' | 'today'

function getDayStatus(
  dateStr: string,
  today: string,
  logs: Record<string, DayLog>,
  templateExerciseCounts: Record<string, number>
): DayStatus {
  if (dateStr > today) return 'future'
  if (dateStr === today) return 'today'
  const log = logs[dateStr]
  if (!log || log.completedExerciseIds.length === 0) return 'skip'
  const total = templateExerciseCounts[dateStr] ?? log.completedExerciseIds.length
  return log.completedExerciseIds.length >= total ? 'full' : 'partial'
}

const STATUS_STYLES: Record<DayStatus, string> = {
  full:    'bg-brand text-white font-bold',
  partial: 'bg-amber text-white font-bold',
  skip:    'bg-gray-100 text-gray-300 border border-dashed border-gray-300',
  today:   'bg-dark text-white font-bold ring-2 ring-brand',
  future:  'text-gray-500',
}

interface Props {
  year: number
  month: number // 0-indexed
  logs: Record<string, DayLog>
  templateExerciseCounts: Record<string, number>
  today: string
  onSelectDate: (date: string) => void
}

export function CalendarGrid({ year, month, logs, templateExerciseCounts, today, onSelectDate }: Props) {
  const first = startOfMonth(new Date(year, month))
  const last  = endOfMonth(new Date(year, month))
  const days  = eachDayOfInterval({ start: first, end: last })
  const startPad = getDay(first) // 0=Sun

  const DAY_LABELS = ['日', '月', '火', '水', '木', '金', '土']

  // Month stats
  const monthDays = days.map(d => format(d, 'yyyy-MM-dd')).filter(d => d <= today)
  const fullDays    = monthDays.filter(d => getDayStatus(d, today, logs, templateExerciseCounts) === 'full').length
  const partialDays = monthDays.filter(d => getDayStatus(d, today, logs, templateExerciseCounts) === 'partial').length
  const achieved = fullDays + partialDays
  const rate = monthDays.length > 0 ? Math.round((achieved / monthDays.length) * 100) : 0

  return (
    <div>
      {/* Stats */}
      <div className="flex justify-around text-center py-3 border-b border-gray-100 bg-white">
        <div><p className="text-lg font-black text-brand">{achieved}</p><p className="text-xs text-gray-400">今月達成日</p></div>
        <div><p className="text-lg font-black text-dark">{fullDays}</p><p className="text-xs text-gray-400">完全達成</p></div>
        <div><p className="text-lg font-black text-green-500">{rate}%</p><p className="text-xs text-gray-400">達成率</p></div>
      </div>

      {/* Day labels */}
      <div className="grid grid-cols-7 bg-white px-2 pt-2">
        {DAY_LABELS.map((d, i) => (
          <div key={d} className={`text-center text-xs font-semibold py-1 ${i === 0 ? 'text-red-400' : i === 6 ? 'text-blue-400' : 'text-gray-400'}`}>
            {d}
          </div>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-7 bg-white px-2 pb-4 gap-y-1">
        {Array.from({ length: startPad }).map((_, i) => <div key={`pad-${i}`} />)}
        {days.map(day => {
          const dateStr = format(day, 'yyyy-MM-dd')
          const status  = getDayStatus(dateStr, today, logs, templateExerciseCounts)
          const dayNum  = day.getDate()
          return (
            <div key={dateStr} className="flex justify-center items-center py-0.5">
              <button
                onClick={() => status !== 'future' && onSelectDate(dateStr)}
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs transition-transform active:scale-95
                  ${STATUS_STYLES[status]}`}
                disabled={status === 'future'}
              >
                {dayNum}
              </button>
            </div>
          )
        })}
      </div>

      {/* Legend */}
      <div className="flex gap-4 px-4 py-2 text-xs text-gray-500 bg-white border-t border-gray-100">
        <span><span className="inline-block w-2.5 h-2.5 rounded-full bg-brand mr-1"/>全完了</span>
        <span><span className="inline-block w-2.5 h-2.5 rounded-full bg-amber mr-1"/>一部完了</span>
        <span><span className="inline-block w-2.5 h-2.5 rounded-full bg-gray-200 border border-dashed border-gray-300 mr-1"/>スキップ</span>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: DayDetailSheet 実装**

```tsx
// src/components/DayDetailSheet.tsx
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
      <div className="w-full max-w-md mx-auto bg-white rounded-t-2xl shadow-xl max-h-[80vh] overflow-y-auto"
           onClick={e => e.stopPropagation()}>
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
```

- [ ] **Step 5: CalendarPage 実装**

```tsx
// src/pages/CalendarPage.tsx
import { useState } from 'react'
import { format, addMonths, subMonths } from 'date-fns'
import { useWorkoutStore } from '@/stores/workoutStore'
import { CalendarGrid } from '@/components/CalendarGrid'
import { DayDetailSheet } from '@/components/DayDetailSheet'

export function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const logs = useWorkoutStore(s => s.logs)
  const today = format(new Date(), 'yyyy-MM-dd')

  const year  = currentDate.getFullYear()
  const month = currentDate.getMonth()

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Month navigation */}
      <div className="bg-white flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <button onClick={() => setCurrentDate(subMonths(currentDate, 1))} className="text-gray-400 text-xl px-2">‹</button>
        <h1 className="font-bold text-lg text-dark">{year}年 {month + 1}月</h1>
        <button onClick={() => setCurrentDate(addMonths(currentDate, 1))} className="text-gray-400 text-xl px-2">›</button>
      </div>

      <CalendarGrid
        year={year}
        month={month}
        logs={logs}
        templateExerciseCounts={{}}
        today={today}
        onSelectDate={setSelectedDate}
      />

      {selectedDate && (
        <DayDetailSheet date={selectedDate} onClose={() => setSelectedDate(null)} />
      )}
    </div>
  )
}
```

- [ ] **Step 6: テスト実行（PASS 確認）**

```bash
npx vitest run tests/components/CalendarGrid.test.tsx
```

- [ ] **Step 7: コミット**

```bash
git add src/components/CalendarGrid.tsx src/components/DayDetailSheet.tsx src/pages/CalendarPage.tsx tests/components/CalendarGrid.test.tsx
git commit -m "feat: implement CalendarPage with day status colors and detail sheet"
```

---

## Task 10: メニュー管理画面

**Files:**
- Create: `src/components/MenuSelectSheet.tsx`
- Modify: `src/pages/MenuPage.tsx`

- [ ] **Step 1: MenuSelectSheet 実装**

```tsx
// src/components/MenuSelectSheet.tsx
import { useState } from 'react'
import { filterTemplates } from '@/data/presets'
import type { Goal, Location, MenuTemplate } from '@/types'

interface Props {
  dayLabel: string
  onSelect: (template: MenuTemplate | null) => void
  onClose: () => void
}

export function MenuSelectSheet({ dayLabel, onSelect, onClose }: Props) {
  const [goal, setGoal] = useState<Goal>('strength')
  const [loc, setLoc] = useState<Exclude<Location, 'both'>>('home')

  const templates = filterTemplates(goal, loc)

  return (
    <div className="fixed inset-0 z-50 flex items-end" onClick={onClose}>
      <div className="w-full max-w-md mx-auto bg-gray-100 rounded-t-2xl shadow-xl max-h-[85vh] overflow-y-auto"
           onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="bg-white flex items-center justify-between px-4 py-3 border-b border-gray-100 rounded-t-2xl">
          <h2 className="font-bold text-base text-dark">{dayLabel}のメニュー</h2>
          <button onClick={onClose} className="text-gray-400 text-xl px-2">✕</button>
        </div>

        {/* Filters */}
        <div className="bg-white px-4 pb-3 flex flex-col gap-2 border-b border-gray-100">
          <div className="flex bg-gray-100 rounded-lg p-0.5 mt-2">
            {(['strength', 'fat_loss'] as Goal[]).map(g => (
              <button key={g} onClick={() => setGoal(g)}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors
                  ${goal === g ? 'bg-dark text-white' : 'text-gray-500'}`}>
                {g === 'strength' ? '💪 筋力アップ' : '🔥 脂肪燃焼'}
              </button>
            ))}
          </div>
          <div className="flex bg-gray-100 rounded-lg p-0.5">
            {(['home', 'outdoor'] as Exclude<Location, 'both'>[]).map(l => (
              <button key={l} onClick={() => setLoc(l)}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors
                  ${loc === l ? 'bg-brand text-white' : 'text-gray-500'}`}>
                {l === 'home' ? '🏠 自宅' : '🌳 屋外'}
              </button>
            ))}
          </div>
        </div>

        {/* Template list */}
        <div className="p-3 flex flex-col gap-2">
          {templates.map(t => (
            <button key={t.id} onClick={() => onSelect(t)}
              className="bg-white rounded-xl p-3.5 flex items-center gap-3 text-left w-full shadow-sm active:scale-95 transition-transform">
              <div className="w-9 h-9 bg-orange-50 rounded-lg flex items-center justify-center text-xl shrink-0">
                {t.goal === 'strength' ? '💪' : '🔥'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-dark">{t.name}</p>
                <p className="text-xs text-gray-400">{t.exercises.length}種目 · 約{t.estimatedMinutes}分 · {t.exercises.reduce((s, e) => s + e.calorieEstimate, 0)}kcal</p>
              </div>
              <span className="text-gray-300 text-lg">›</span>
            </button>
          ))}

          {/* Rest day option */}
          <button onClick={() => onSelect(null)}
            className="bg-white rounded-xl p-3.5 flex items-center gap-3 text-left w-full opacity-60 border border-dashed border-gray-300 active:scale-95 transition-transform">
            <div className="w-9 h-9 bg-gray-100 rounded-lg flex items-center justify-center text-xl shrink-0">😴</div>
            <div>
              <p className="font-semibold text-sm text-gray-400">休息日に設定</p>
              <p className="text-xs text-gray-300">この日はメニューなし</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: MenuPage 実装**

```tsx
// src/pages/MenuPage.tsx
import { useState } from 'react'
import { useMenuStore } from '@/stores/menuStore'
import { getTemplateById } from '@/data/presets'
import { MenuSelectSheet } from '@/components/MenuSelectSheet'
import { IntensityToggle } from '@/components/IntensityToggle'
import type { DayOfWeek, MenuTemplate } from '@/types'

const DAYS: { key: DayOfWeek; label: string }[] = [
  { key: 'mon', label: '月' }, { key: 'tue', label: '火' },
  { key: 'wed', label: '水' }, { key: 'thu', label: '木' },
  { key: 'fri', label: '金' }, { key: 'sat', label: '土' },
  { key: 'sun', label: '日' },
]

export function MenuPage() {
  const [editingDay, setEditingDay] = useState<DayOfWeek | null>(null)
  const { weeklyPlan, setDayPlan } = useMenuStore()

  const handleSelect = (template: MenuTemplate | null) => {
    if (!editingDay) return
    setDayPlan(editingDay, {
      ...weeklyPlan[editingDay],
      menuTemplateId: template?.id ?? null,
    })
    setEditingDay(null)
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-white px-4 py-3 border-b border-gray-100">
        <h1 className="font-bold text-lg text-dark">週間メニュー</h1>
      </div>

      <div className="p-3 flex flex-col gap-2">
        {DAYS.map(({ key, label }) => {
          const plan = weeklyPlan[key]
          const template = plan.menuTemplateId ? getTemplateById(plan.menuTemplateId) : undefined

          return (
            <div key={key} className="bg-white rounded-xl overflow-hidden">
              <button
                onClick={() => setEditingDay(key)}
                className={`w-full px-4 py-3 flex items-center gap-3 text-left border-l-4 transition
                  ${template ? 'border-brand' : 'border-gray-200'}`}
              >
                <span className="w-6 text-xs text-gray-400 shrink-0">{label}</span>
                <div className="flex-1 min-w-0">
                  {template ? (
                    <>
                      <p className="font-semibold text-sm text-dark">{template.name}</p>
                      <p className="text-xs text-gray-400">
                        {template.exercises.length}種目 · 約{template.estimatedMinutes}分 · {template.exercises.reduce((s, e) => s + e.calorieEstimate, 0)}kcal
                      </p>
                    </>
                  ) : (
                    <p className="text-sm text-gray-300">休息日</p>
                  )}
                </div>
                {template ? (
                  <span className="text-xs bg-orange-50 text-brand px-2 py-0.5 rounded">
                    {plan.intensity === 'light' ? '弱' : plan.intensity === 'medium' ? '中' : '強'}
                  </span>
                ) : (
                  <span className="text-xs text-gray-300 border border-dashed border-gray-200 px-2 py-0.5 rounded">変更</span>
                )}
              </button>

              {template && (
                <div className="px-4 pb-3 border-t border-gray-50">
                  <p className="text-xs text-gray-400 mb-1.5 mt-2">強度</p>
                  <IntensityToggle
                    value={plan.intensity}
                    onChange={v => setDayPlan(key, { ...plan, intensity: v })}
                  />
                </div>
              )}
            </div>
          )
        })}
      </div>

      {editingDay && (
        <MenuSelectSheet
          dayLabel={DAYS.find(d => d.key === editingDay)?.label ?? ''}
          onSelect={handleSelect}
          onClose={() => setEditingDay(null)}
        />
      )}
    </div>
  )
}
```

- [ ] **Step 3: 動作確認**

```bash
npm run dev
```

Expected: メニュー管理でメニューを選択・割り当て・強度変更ができる

- [ ] **Step 4: コミット**

```bash
git add src/components/MenuSelectSheet.tsx src/pages/MenuPage.tsx
git commit -m "feat: implement MenuPage with menu selection sheet"
```

---

## Task 11: 実績・バッジ画面

**Files:**
- Create: `src/components/BadgeGrid.tsx`
- Create: `src/components/WeeklyBar.tsx`
- Modify: `src/pages/AchievementsPage.tsx`
- Modify: `src/hooks/useAchievements.ts`

- [ ] **Step 1: useAchievements 実装（バッジ解放ロジック）**

```ts
// src/hooks/useAchievements.ts
import { useEffect } from 'react'
import { format, subDays } from 'date-fns'
import { useWorkoutStore } from '@/stores/workoutStore'
import { useAchievementStore } from '@/stores/achievementStore'
import { useStreak } from './useStreak'

export function useAchievements() {
  const logs = useWorkoutStore(s => s.logs)
  const { unlockBadge, badges } = useAchievementStore()
  const { currentStreak, longestStreak } = useStreak()

  useEffect(() => {
    if (currentStreak >= 3)  unlockBadge('streak-3')
    if (currentStreak >= 7)  unlockBadge('streak-7')
    if (currentStreak >= 14) unlockBadge('streak-14')

    const totalDays = Object.values(logs).filter(l => l.completedExerciseIds.length > 0).length
    if (totalDays >= 30) unlockBadge('total-30')

    const perfectCount = Object.values(logs).filter(l => l.completedAt !== null).length
    if (perfectCount >= 10) unlockBadge('perfect-10')

    // Comeback badge: 3+ day gap then workout
    const today = format(new Date(), 'yyyy-MM-dd')
    const todayLog = logs[today]
    if (todayLog && todayLog.completedExerciseIds.length > 0) {
      const yesterday = format(subDays(new Date(), 1), 'yyyy-MM-dd')
      const twoDaysAgo = format(subDays(new Date(), 2), 'yyyy-MM-dd')
      const threeDaysAgo = format(subDays(new Date(), 3), 'yyyy-MM-dd')
      const hasGap = !logs[yesterday] && !logs[twoDaysAgo] && !logs[threeDaysAgo]
      if (hasGap) unlockBadge('comeback')
    }
  }, [logs, currentStreak])

  return { badges, currentStreak, longestStreak }
}
```

- [ ] **Step 2: BadgeGrid 実装**

```tsx
// src/components/BadgeGrid.tsx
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
```

- [ ] **Step 3: WeeklyBar 実装**

```tsx
// src/components/WeeklyBar.tsx
import { format, subDays, startOfWeek } from 'date-fns'
import { ja } from 'date-fns/locale'
import type { DayLog } from '@/types'

interface Props {
  logs: Record<string, DayLog>
  weekStart?: Date
}

type BarStatus = 'full' | 'partial' | 'skip' | 'future'

export function WeeklyBar({ logs, weekStart }: Props) {
  const start = weekStart ?? startOfWeek(subDays(new Date(), 7), { weekStartsOn: 1 })
  const today = format(new Date(), 'yyyy-MM-dd')

  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(start)
    date.setDate(date.getDate() + i)
    const dateStr = format(date, 'yyyy-MM-dd')
    const log = logs[dateStr]
    let status: BarStatus = 'future'
    if (dateStr <= today) {
      if (!log || log.completedExerciseIds.length === 0) status = 'skip'
      else if (log.completedAt) status = 'full'
      else status = 'partial'
    }
    return { dateStr, label: format(date, 'E', { locale: ja }), status }
  })

  const BAR_COLOR: Record<BarStatus, string> = {
    full: 'bg-brand', partial: 'bg-amber', skip: 'bg-gray-200', future: 'bg-gray-100',
  }

  return (
    <div className="flex items-end gap-1.5 h-20">
      {days.map(({ dateStr, label, status }) => (
        <div key={dateStr} className="flex flex-col items-center gap-1 flex-1">
          <div className={`w-full rounded-t-sm flex-1 min-h-[8px] ${BAR_COLOR[status]}`} />
          <span className="text-xs text-gray-400">{label}</span>
        </div>
      ))}
    </div>
  )
}
```

- [ ] **Step 4: AchievementsPage 実装**

```tsx
// src/pages/AchievementsPage.tsx
import { useAchievements } from '@/hooks/useAchievements'
import { useWorkoutStore } from '@/stores/workoutStore'
import { useAchievementStore } from '@/stores/achievementStore'
import { BadgeGrid } from '@/components/BadgeGrid'
import { WeeklyBar } from '@/components/WeeklyBar'
import { format } from 'date-fns'

export function AchievementsPage() {
  const { badges, currentStreak, longestStreak } = useAchievements()
  const logs = useWorkoutStore(s => s.logs)
  const { totalCompletedDays, totalCalories } = useAchievementStore()
  const today = format(new Date(), 'yyyy-MM-dd')

  const thisMonth = today.slice(0, 7)
  const monthDays = Object.keys(logs).filter(d => d.startsWith(thisMonth) && d <= today)
  const monthAchieved = monthDays.filter(d => logs[d].completedExerciseIds.length > 0).length
  const monthRate = monthDays.length > 0 ? Math.round((monthAchieved / monthDays.length) * 100) : 0

  return (
    <div className="min-h-screen bg-gray-100 pb-6">
      {/* Streak hero */}
      <div className="bg-dark px-4 py-6 text-center">
        <div className="text-5xl mb-2">🔥</div>
        <p className="text-3xl font-black text-white">{currentStreak}日連続達成中</p>
        <p className="text-sm text-gray-400 mt-1">最長記録: {longestStreak}日</p>
      </div>

      {/* Stats */}
      <div className="bg-white flex justify-around py-4 border-b border-gray-100">
        <div className="text-center"><p className="text-xl font-black text-brand">{totalCompletedDays}</p><p className="text-xs text-gray-400">総達成日</p></div>
        <div className="text-center"><p className="text-xl font-black text-dark">{totalCalories.toLocaleString()}</p><p className="text-xs text-gray-400">総消費kcal</p></div>
        <div className="text-center"><p className="text-xl font-black text-green-500">{monthRate}%</p><p className="text-xs text-gray-400">今月達成率</p></div>
      </div>

      {/* Badges */}
      <div className="bg-white mt-2 p-4">
        <h2 className="font-bold text-sm text-dark mb-4">獲得バッジ</h2>
        <BadgeGrid badges={badges} />
        <p className="text-center text-xs text-gray-300 mt-4">灰色バッジはまだ未解放</p>
      </div>

      {/* Weekly summary */}
      <div className="bg-white mt-2 p-4">
        <h2 className="font-bold text-sm text-dark mb-4">先週の振り返り</h2>
        <WeeklyBar logs={logs} />
        <div className="flex gap-3 mt-3 text-xs">
          <span><span className="inline-block w-2.5 h-2.5 rounded-sm bg-brand mr-1"/>全完了</span>
          <span><span className="inline-block w-2.5 h-2.5 rounded-sm bg-amber mr-1"/>一部完了</span>
          <span><span className="inline-block w-2.5 h-2.5 rounded-sm bg-gray-200 mr-1"/>スキップ</span>
        </div>
      </div>

      {/* Forgiveness note */}
      <div className="mx-3 mt-2 bg-orange-50 border border-orange-100 rounded-xl p-3 text-center text-xs text-brand">
        サボった日があっても大丈夫。また今日から再スタートしよう 🔄
      </div>
    </div>
  )
}
```

- [ ] **Step 5: 動作確認**

```bash
npm run dev
```

Expected: 実績画面にストリーク・バッジ・先週グラフが表示される

- [ ] **Step 6: コミット**

```bash
git add src/hooks/useAchievements.ts src/components/BadgeGrid.tsx src/components/WeeklyBar.tsx src/pages/AchievementsPage.tsx
git commit -m "feat: implement AchievementsPage with badges, streak, weekly summary"
```

---

## Task 12: 通知機能（Web Notification API）

**Files:**
- Create: `src/hooks/useNotification.ts`
- Modify: `src/pages/MenuPage.tsx`（通知時刻UI）
- Modify: `src/main.tsx`（起動時チェック）

- [ ] **Step 1: useNotification 実装**

```ts
// src/hooks/useNotification.ts
import { useEffect } from 'react'
import { useMenuStore } from '@/stores/menuStore'
import { format } from 'date-fns'

const DAY_MAP: Record<number, string> = {
  0: 'sun', 1: 'mon', 2: 'tue', 3: 'wed', 4: 'thu', 5: 'fri', 6: 'sat',
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) return false
  if (Notification.permission === 'granted') return true
  const result = await Notification.requestPermission()
  return result === 'granted'
}

export function useNotificationScheduler() {
  const weeklyPlan = useMenuStore(s => s.weeklyPlan)

  useEffect(() => {
    const dayKey = DAY_MAP[new Date().getDay()] as keyof typeof weeklyPlan
    const plan = weeklyPlan[dayKey]
    if (!plan.notificationTime || Notification.permission !== 'granted') return

    const [hours, minutes] = plan.notificationTime.split(':').map(Number)
    const now = new Date()
    const target = new Date(now)
    target.setHours(hours, minutes, 0, 0)

    const diff = target.getTime() - now.getTime()
    if (diff <= 0) return

    const timer = setTimeout(() => {
      new Notification('筋トレの時間です！', {
        body: `今日の${plan.menuTemplateId ? 'メニュー' : 'トレーニング'}を始めましょう 💪`,
        icon: '/icon-192.png',
      })
    }, diff)

    return () => clearTimeout(timer)
  }, [weeklyPlan])
}
```

- [ ] **Step 2: main.tsx に通知スケジューラー組み込み**

```tsx
// src/main.tsx — App コンポーネント内で useNotificationScheduler() を呼ぶ
// App.tsx に追加:
import { useNotificationScheduler } from './hooks/useNotification'

export default function App() {
  useNotificationScheduler()
  // ... 残りは変更なし
}
```

- [ ] **Step 3: MenuPage に通知時刻UIを追加**

`MenuPage.tsx` の各曜日カードに通知時刻入力を追加する。既存の `IntensityToggle` の下に追記:

```tsx
{/* 通知時刻（任意） */}
{template && (
  <div className="px-4 pb-3">
    <p className="text-xs text-gray-400 mb-1">⏰ 通知時刻（任意）</p>
    <input
      type="time"
      value={plan.notificationTime ?? ''}
      onChange={e => setDayPlan(key, { ...plan, notificationTime: e.target.value || null })}
      className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 text-gray-700 focus:outline-none focus:border-brand"
    />
  </div>
)}
```

- [ ] **Step 4: 通知許可ボタンをメニュー管理画面の上部に追加**

`MenuPage.tsx` のヘッダー部分に追加:

```tsx
import { requestNotificationPermission } from '@/hooks/useNotification'

// JSX内:
{Notification.permission !== 'granted' && (
  <button
    onClick={requestNotificationPermission}
    className="mt-2 text-xs text-brand bg-orange-50 px-3 py-1.5 rounded-lg w-full"
  >
    🔔 通知を許可してリマインドを受け取る
  </button>
)}
```

- [ ] **Step 5: コミット**

```bash
git add src/hooks/useNotification.ts src/pages/MenuPage.tsx src/App.tsx
git commit -m "feat: add Web Notification API scheduler for workout reminders"
```

---

## Task 13: ビルド確認 + PWA 動作確認

**Files:**
- なし（確認のみ）

- [ ] **Step 1: 型チェック**

```bash
npx tsc --noEmit
```

Expected: エラーなし

- [ ] **Step 2: テスト全実行**

```bash
npx vitest run
```

Expected: 全テスト PASS

- [ ] **Step 3: ビルド**

```bash
npm run build
npm run preview
```

Expected: http://localhost:4173 でアプリが動作。Service Worker が登録される。

- [ ] **Step 4: モバイル動作確認**

ブラウザの開発者ツール → デバイスエミュレーター → iPhone 14 Pro に設定し、全4画面を操作確認:
- メニュー管理 → メニュー割り当て → 今日画面で種目表示を確認
- 種目完了ボタンをタップ → 緑に変化を確認
- カレンダーで今日の日付にアンバー/オレンジが付くことを確認
- 実績画面でストリークが表示されることを確認

- [ ] **Step 5: 最終コミット**

```bash
git add -A
git commit -m "feat: complete workout management PWA"
```

---

## 自己レビュー

### スペックカバレッジチェック

| 要件 | 対応タスク |
|------|-----------|
| 週間メニュー作成 | Task 10 |
| 筋力/脂肪燃焼プリセット | Task 3, Task 10 |
| 自宅/屋外切り替え | Task 7 (LocationToggle), Task 8 |
| 消費カロリー目安 | Task 5 (useToday), Task 8 |
| 15-30分メニュー | Task 3 (全テンプレートが15-30分) |
| 弱/中/強強度設定 | Task 7 (IntensityToggle), Task 3 |
| 種目ごとの軽/重切り替え | Task 10 (MenuPage IntensityToggle per exercise) |
| タップで完了 | Task 7, Task 8 |
| 完了後グレーアウト/色変化 | Task 7 (ExerciseButton) |
| カレンダー達成確認 | Task 9 |
| 日付タップで詳細 | Task 9 (DayDetailSheet) |
| 通知時刻設定 | Task 12 |
| ストリーク表示 | Task 5, Task 11 |
| プッシュ通知リマインド | Task 12 |
| サボり許容設計 | Task 8 (メッセージ), Task 11 (復活バッジ) |
| 週次サマリー | Task 11 (WeeklyBar) |
| 実績バッジ | Task 11 |
| 一部完了カレンダー表示（黄） | Task 9 (CalendarGrid) |
