# 回収状況表示板（kaishu-clock）

大きな支出（例: 指輪代）を目標金額として設定し、日々の節約ペースと「無駄遣い」の記録によって
回収の進捗をリアルタイムに可視化するWebアプリ。夕張市の「借金時計」をモチーフにしたLED風表示。

無駄遣いを記録すると実効目標額（目標額 + 無駄遣い合計）が増える＝借金時計のテーマ通り「無駄遣い＝借金が増える」仕様。

## 技術スタック

- Next.js (App Router) + TypeScript
- PostgreSQL（Docker Compose）+ Prisma
- NextAuth.js (Auth.js v5, Credentials Provider) + bcryptjs

## セットアップ

```bash
# 1. PostgreSQLコンテナを起動
docker compose up -d

# 2. 依存関係インストール
npm install

# 3. .env を作成（DATABASE_URL と AUTH_SECRET を設定）
cp .env.example .env
# AUTH_SECRET は以下で生成できます
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# 4. マイグレーション実行
npx prisma migrate dev

# 5. 開発サーバー起動
npm run dev
```

http://localhost:3000 を開き、新規登録 → 目標設定 → ダッシュボードで回収状況を確認できます。

## 主な画面・API

| パス | 内容 |
|---|---|
| `/register`, `/login` | ユーザー登録・ログイン |
| `/` | ダッシュボード（LED風カウントアップ表示・進捗バー・無駄遣い記録・証券口座の資産記録） |
| `/goal` | 目標（目標額・開始日・1日あたりの節約ペース・証券口座2つの初期資産）の設定・編集 |
| `/api/goal` | 目標と証券口座のCRUD |
| `/api/waste`, `/api/waste/[id]` | 無駄遣い記録の作成・削除 |
| `/api/asset-record`, `/api/asset-record/[id]` | 証券口座の日次資産・評価損益記録の作成・削除 |

## 進捗計算ロジック（`src/lib/progress.ts`）

- 実効目標額 = 目標金額 + 無駄遣い記録の合計
- 回収済み累計額 = 1日あたりの節約ペース ÷ 86400秒 × 開始日からの経過秒数
- 残額（節約ペース） = 実効目標額 − 回収済み累計額（小数点2桁まで表示）
- 達成率 = 回収済み累計額 ÷ 実効目標額 × 100

秒単位のカウントアップはクライアント側で `setInterval` により計算しており、サーバーからのリアルタイムプッシュは不要。

### 証券口座の資産・評価損益（`calculateInvestmentTotals`）

証券口座（最大2つ）ごとに初期資産額を目標設定時に登録し、日々の資産額・評価損益を記録できる。
最新の記録から以下を算出し、節約ベースの残額をそれぞれ相殺した2種類の残額をダッシュボードに表示する。

- 資産増加合計 = Σ（口座ごとの最新資産額 − 初期資産額）
- 評価損益合計 = Σ（口座ごとの最新評価損益）
- 残額（資産増加を相殺） = 残額（節約ペース） − 資産増加合計
- 残額（評価損益を相殺） = 残額（節約ペース） − 評価損益合計

未記録の口座は増減0として扱う。

## 将来的なAWS移行について

ローカル完結（Docker PostgreSQL）から、以下のような構成への移行を想定できる作りにしてある。

- DB: PostgreSQL → Amazon RDS for PostgreSQL
- ホスティング: `npm run dev` → AWS Amplify Hosting（Next.js SSR対応）
- 認証: Credentials Provider → Amazon Cognito 等に差し替え
