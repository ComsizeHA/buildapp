# 筋トレ管理WEBアプリ 設計仕様書

**作成日:** 2026-07-12  
**技術スタック:** React + TypeScript + Vite + React Router + Zustand + Tailwind CSS  
**データ永続化:** localStorage のみ（バックエンドなし）  
**対応端末:** モバイルファースト（最低限PCでも使用可）  
**PWA:** Service Worker + Web App Manifest によるホーム画面追加・プッシュ通知対応

---

## 1. アーキテクチャ

### 画面構成（React Router）

```
/           → 今日の画面（デフォルト）
/calendar   → カレンダー画面
/menu       → メニュー管理画面
/achievements → 実績・サマリー画面
```

ボトムナビゲーションバーで4画面を切り替える。

### 状態管理（Zustand + localStorage永続化）

| ストア | 責務 |
|--------|------|
| `menuStore` | 週間メニュー定義（曜日→メニュー割り当て） |
| `workoutStore` | 日別の種目完了状態（日付キーで管理） |
| `settingsStore` | 通知時刻・デフォルト場所・達成閾値 |
| `achievementStore` | バッジ取得状態・ストリーク記録 |

全ストアは `zustand/middleware` の `persist` で localStorage に自動保存する。

### ディレクトリ構成

```
src/
  pages/          # 4画面コンポーネント
  components/     # 再利用UIコンポーネント
  stores/         # Zustandストア
  data/           # プリセットメニュー定義（静的JSON）
  hooks/          # カスタムフック
  types/          # TypeScript型定義
```

---

## 2. データモデル

### MenuTemplate（メニューテンプレート）

```ts
type ExerciseIntensity = 'light' | 'medium' | 'hard'

interface Exercise {
  id: string
  name: string
  sets?: number
  reps?: number
  durationSec?: number
  calorieEstimate: number      // kcal
  intensityVariants: {
    light: Omit<Exercise, 'intensityVariants'>
    hard: Omit<Exercise, 'intensityVariants'>
  }
}

interface MenuTemplate {
  id: string
  name: string
  goal: 'strength' | 'fat_loss'
  location: 'home' | 'outdoor' | 'both'
  estimatedMinutes: number     // 15〜30
  exercises: Exercise[]        // 各強度の基準種目
}
```

### WeeklyPlan（週間プラン）

```ts
type DayOfWeek = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'

interface DayPlan {
  menuTemplateId: string | null  // null = 休息日
  intensity: ExerciseIntensity
  location: 'home' | 'outdoor'
  notificationTime: string | null  // "07:00" or null
  // 種目レベルの個別強度上書き
  exerciseOverrides: Record<string, ExerciseIntensity>
}

type WeeklyPlan = Record<DayOfWeek, DayPlan>
```

### WorkoutLog（実行ログ）

```ts
interface DayLog {
  date: string              // "2026-07-12"
  menuTemplateId: string
  completedExerciseIds: string[]
  totalCalories: number
  completedAt: string | null  // ISO8601、全完了時刻
}

type WorkoutLog = Record<string, DayLog>  // date string → DayLog
```

### Achievement（実績）

```ts
interface Badge {
  id: string
  name: string
  emoji: string
  description: string
  unlockedAt: string | null  // null = 未獲得
}

interface AchievementState {
  badges: Badge[]
  currentStreak: number
  longestStreak: number
  totalCompletedDays: number
  totalCalories: number
}
```

---

## 3. 画面仕様

### 3-1. 今日の画面（`/`）

**表示内容:**
- 今日の曜日・メニュー名・推定消費カロリー・推定所要時間
- 自宅/屋外トグル（リアルタイムで種目切り替え）
- 弱/中/強トグル（リアルタイムで全種目の強度切り替え）
- 進捗バー（完了数 / 全種目数）
- 種目ごとの完了ボタン一覧
- ストリーク・今週達成数バナー

**種目ボタンの状態:**
- **未完了:** 白背景・グレーボタン
- **実行中（直近タップ対象）:** オレンジ枠・オレンジボタン「完了!」
- **完了済み:** 緑背景・緑ボタン「✓ 完了」・テキストに取り消し線・透明度0.7

**全完了時の演出:**
- お祝いアニメーション（confetti風）
- 消費カロリー・ストリーク更新を表示

**休息日の場合:** 「今日は休息日」メッセージ＋「メニューを追加」ボタン

---

### 3-2. カレンダー画面（`/calendar`）

**表示内容:**
- 月表示カレンダー（月切り替えボタン付き）
- 月間サマリー（達成日数・ストリーク・達成率）
- 曜日ラベル行

**日付セルの色:**
| 状態 | 表示 |
|------|------|
| 全種目完了 | オレンジ塗り丸 |
| 一部完了（≥1種目） | アンバー（黄）塗り丸 |
| スキップ・未実施 | グレー破線丸 |
| 今日 | 濃紺塗り丸＋オレンジ枠 |
| 未来 | 数字のみ（白背景） |

**日付タップ時:**
- ボトムシートで詳細表示
- その日のメニュー名・場所・強度・種目別完了状態
- 過去の記録は修正可能（完了ボタンの再タップで切り替え）
- 合計消費カロリー・所要時間・完了率を表示

---

### 3-3. メニュー管理画面（`/menu`）

**週間一覧:**
- 目的（筋力アップ / 脂肪燃焼）トグル → 変更時にプリセット再提案
- デフォルト場所（自宅 / 屋外）トグル
- 月〜日の7行リスト（メニュー名・種目数・時間・kcal・強度バッジ）
- 休息日は「+ 追加」ボタン

**曜日タップ → メニュー選択画面:**
1. 目的・場所フィルター（3択）
2. プリセットメニュー一覧（名前・種目数・時間・kcal）
3. 「カスタムメニューを作成」
4. 「休息日に設定」
5. 選択後 → 強度・場所の曜日別調整 → 「○曜日に設定する」で確定

**種目詳細編集:**
- 各種目に「↑弱」「↓強」ボタンで個別強度切り替え
- ドラッグで種目順序変更（`@dnd-kit/core` 使用）
- 通知時刻（任意）— 設定するとその時刻に Web Push 通知

---

### 3-4. 実績画面（`/achievements`）

**ストリークヒーロー:**
- 現在の連続日数・最長記録
- 直近7日間のミニカレンダー（橙/黄/白）

**累計統計:** 総達成日数・総消費kcal・今月達成率

**バッジグリッド（4列）:**

| バッジ | 取得条件 |
|--------|---------|
| 🔥 3日連続 | ストリーク3日 |
| ⚡ 7日連続 | ストリーク7日 |
| 🌟 14日連続 | ストリーク14日 |
| 🏆 30日達成 | 累計達成30日 |
| 💪 強度アップ | 種目を「強」に切り替えて完了 |
| 🦅 早朝の鷹 | 7時前に全完了 |
| 🔄 復活！ | 3日以上の空白後に再開 |
| 💯 パーフェクト×10 | 全種完了を10回達成 |

未獲得バッジは透明度0.3でグレー表示。

**週次サマリー（月曜0時更新）:**
- 先週の曜日別達成状況（棒グラフ）
- 達成日数・消費kcal合計・全種完了率・前週比
- AIなし固定テンプレートの励ましメッセージ（前週比に応じて切り替え）

---

## 4. プリセットメニュー定義

### 筋力アップ × 自宅

| メニュー名 | 種目例 | 時間 | kcal |
|-----------|--------|------|------|
| 上半身トレーニング | プッシュアップ・スクワット・プランク・マウンテンクライマー | 25分 | 120 |
| 下半身トレーニング | スクワット・ランジ・カーフレイズ・グルートブリッジ | 25分 | 130 |
| 全身トレーニング | バーピー・プッシュアップ・スクワット・プランク・ジャンプ | 30分 | 150 |
| 体幹・ストレッチ | プランク・サイドプランク・ブリッジ・ストレッチ | 15分 | 60 |

### 脂肪燃焼 × 自宅

| メニュー名 | 種目例 | 時間 | kcal |
|-----------|--------|------|------|
| 有酸素サーキット | ジャンピングジャック・バーピー・マウンテンクライマー・ハイニー | 20分 | 180 |
| HIIT入門 | 20秒全力×10種目 | 15分 | 150 |

### 筋力アップ × 屋外

| メニュー名 | 種目例 | 時間 | kcal |
|-----------|--------|------|------|
| 公園トレーニング | 懸垂（鉄棒）・ディップス（ベンチ）・スプリント・プッシュアップ | 25分 | 140 |

### 脂肪燃焼 × 屋外

| メニュー名 | 種目例 | 時間 | kcal |
|-----------|--------|------|------|
| 公園ランサーキット | ダッシュ×5本・バーピー・ジャンプランジ | 20分 | 170 |

（自宅プリセットは場所フィルター「どちらも」で屋外でも選択可能）

### 強度バリエーション例

| 基準（中） | 弱 | 強 |
|-----------|----|----|
| プッシュアップ 15回 | 膝つきプッシュアップ 10回 | ダイヤモンドプッシュアップ 12回 |
| スクワット 20回 | チェアスクワット 15回 | ジャンプスクワット 15回 |
| プランク 60秒 | 膝つきプランク 45秒 | プランク+肩タップ 60秒 |

---

## 5. 三日坊主対策設計

1. **一部完了も記録・表示** — 1種目でも完了すればカレンダーに黄色表示。「全部やらないと意味ない」の心理を防ぐ
2. **復活バッジ** — 3日以上の空白後に再開したら取得。サボりを責めず再開を称える
3. **ストリーク継続条件は緩め** — デフォルトで「メニューの50%以上完了」で達成とみなす（設定で変更可）
4. **プッシュ通知リマインド** — 設定した時刻に「今日のトレーニングを始めよう」通知（PWA Web Push）
5. **週次サマリーの前週比** — 前週より増えていれば積極的に称える。減っていても責めないメッセージ
6. **強度を下げやすい設計** — 種目単位で「弱」に切り替え可。「キツいからやめる」を防ぐ

---

## 6. PWA設定

- `manifest.json`: アプリ名・アイコン・テーマカラー・display: standalone
- `service-worker.ts`: キャッシュ戦略（Cache First for assets）+ Web Push 受信
- 通知の実装: `Notification API` + `Push API`（許可取得UI付き）
- ホーム画面追加プロンプト: `beforeinstallprompt` イベントで独自UIを表示

---

## 7. 技術スタック詳細

| 分類 | ライブラリ |
|------|-----------|
| フレームワーク | React 18 + TypeScript |
| ビルド | Vite |
| ルーティング | React Router v6 |
| 状態管理 | Zustand + zustand/middleware (persist) |
| スタイル | Tailwind CSS v3 |
| ドラッグ&ドロップ | @dnd-kit/core |
| PWA | vite-plugin-pwa |
| 日付処理 | date-fns |

---

## 8. 未解決事項・制約

- **スマホネイティブアラーム設定不可**: WEBアプリからは設定できない。Web Push 通知で代替する
- **Push通知はHTTPS必須**: ローカル開発時は通知テスト不可（localhostは例外）
- **PWA通知はブラウザ依存**: iOSはSafari 16.4以降のみ対応
- **消費カロリーは推定値**: 体重・年齢を考慮しない固定値（将来的に設定画面で補正係数を導入可）
