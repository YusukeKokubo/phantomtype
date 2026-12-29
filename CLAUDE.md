# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## プロジェクト概要

Astro + Cloudflare Workers Assets で構築された日本の写真ギャラリーサイト。都市ごとに整理された写真を静的生成（SSG）で表示します。

## 開発コマンド

```bash
npm run dev          # 開発サーバー起動（astro dev）
npm run build        # ビルド（astro build、dist/ に出力）
npm run preview      # ビルド後のプレビュー
npm run lint         # Lintチェック
npm run lint:fix     # Lint自動修正
npm run typecheck    # 型チェック（.astro を含む）
npm run deploy       # ビルド → Cloudflare へデプロイ（wrangler deploy）
```

### 写真データの生成

```bash
npm run generatePics
```

`src/assets/pics/` の JPG から EXIF と LQIP を抽出し、`public/pics.json` を生成する。写真を追加したら必ず実行し、`pics.json` をコミットする。Node.js の型除去機能で TypeScript を直接実行するため、Node 24（`.tool-versions`）が必要。

## アーキテクチャ

### ディレクトリ構造

- `src/` - Astro アプリケーション
  - `pages/` - ファイルベースルーティング（`.astro` ファイル）
  - `layouts/` - 共通レイアウト（`BaseLayout.astro` が OGP・フォント・Tailwind を管理）
  - `components/` - 共通 Astro コンポーネント
  - `content/` - Content Collections（career / values / notes の MD ファイル）
  - `content.config.ts` - コレクション定義（glob loader + Zod スキーマ）
  - `styles/` - Tailwind CSS 入力ファイル（`input.css`）
  - `yusuke/` - Yusuke ページの Astro コンポーネントとデータ
    - `CareerStrip.astro` - キャリア表示
    - `personal-data.ts` - パーソナルのデータ（TS 配列）
    - `blog.ts` - 外部ブログ記事のデータ（日付・タイトル・URL を1行で追加する。新しいサイトは `icons` にも登録する）
    - `utils.ts` - 日付整形
- `@types/` - TypeScript 型定義
- `src/assets/pics/` - 写真ファイル（都市/ロケーション/ファイル名の階層構造、gitignore 対象）
- `public/` - 静的アセット
  - `pics.json` - 自動生成される写真メタデータ（コミット対象）
- `astro.config.mjs` - Astro 設定ファイル（`site` が OGP の絶対 URL に使われる）
- `wrangler.jsonc` - Wrangler 設定（`assets.directory: ./dist`、`html_handling` で末尾スラッシュなしの URL に統一）
- `generatePics/` - 写真データ生成スクリプト

### ルーティング構造

Astro のファイルベースルーティング（`src/pages/`）:

- `index.astro` → `/` — ホームページ（都市選択）
- `yusuke.astro` → `/yusuke` — About ページ
- `[city].astro` → `/:city` — 都市ギャラリーページ（`getStaticPaths` で `pics.json` から生成）
- `[city]/photo/[...filename].astro` → `/:city/photo/:filename` — 写真詳細・EXIF ページ
- `404.astro` → カスタム 404

`[...filename]` の rest パラメータは `.jpg` 等の拡張子付きファイル名をマッチさせるため必要（`[filename]` では拡張子付きをマッチできない）。

### データフロー

1. 写真ファイルを `src/assets/pics/[city]/[location]/[filename].jpg` に配置
2. `npm run generatePics` で `public/pics.json` を生成
3. `[city].astro` / `[city]/photo/[...filename].astro` が `getStaticPaths()` 内で `pics.json` を読み込み、`<Image>` で WebP/AVIF をビルド時生成
4. `npm run build` で Astro ビルドを実行し、`dist/` に HTML + 最適化画像を出力
5. `wrangler deploy` で Cloudflare Workers Assets にアップロード

**注意**: macOS は日本語ファイル名を NFD 形式で保存する場合がある。Cloudflare Workers Assets は NFC の URL でマッチングするため、NFD ファイル名は本番環境で 500 エラーになる。写真追加後はデプロイ前に NFC を確認: `python3 -c "import os,unicodedata; [print(n) for r,d,f in os.walk('src/assets/pics') for n in d+f if n != unicodedata.normalize('NFC',n)]"` (出力なしなら OK)

### Content Collections（career / values）

`src/content/career/*.md` に MD ファイルを追加するだけで career タブに表示される。フロントマター:

```yaml
---
date: "YYYY-MM-DD"       # 開始日（必須）
endDate: "YYYY-MM-DD"    # 終了日（省略可、"Now" で現在）
title: "会社名"           # 表示タイトル（必須）
image: "/yusuke/xxx.webp" # ロゴ画像パス（省略可）
color: "#RRGGBB"          # カードのアクセントカラー（省略可）
---
本文（マークダウン）
```

`src/content/values/values.md` は現在どのページにも表示していない。

### Yusuke ページの構造

`yusuke.astro` が `getCollection()` でビルド時に career / notes を取得し、`personal-data.ts` と `blog.ts` の TS 配列と合わせて静的 HTML を出力する。UI フレームワークは使わず、クライアント側の処理は `<script>` に素の TypeScript で書く。

### URL エンコーディング

- 画像 src（`<img src={...}>`）: `encodeURI()` — スペースを `%20` に変換、`/` はそのまま
- パス生成（`href={...}`）: `encodeURIComponent()` — `/` も含めてすべてエンコード（ただしセグメント単位で適用）

### 技術的詳細

- **Astro**: SSG（`output: 'static'`）、`trailingSlash: 'never'`
- **ページ遷移**: ブラウザ標準の `@view-transition`（`input.css`）を使う。`ClientRouter` は使わないため、`<script>` はページを開くたびに実行され、`astro:page-load` は発生しない
- **Tailwind CSS v4**: `@tailwindcss/vite` を Vite プラグインとして使用（`vite.plugins` に設定）
- **日本語ファイル名対応**: 日本語のファイル名やディレクトリ名が使用可能
- **EXIF 自動抽出**: `generatePics/` スクリプトが抽出し `pics.json` に保存

### コードスタイル

- **インデント**: スペース 2 個
- **セミコロン**: 必要最小限(asNeeded)
- **フォーマッター**: Biome
- **型チェック**: strict モード、strictNullChecks 有効。`.astro` は `@astrojs/ts-content-mapper` 経由で `tsc` が検査する。`package.json` の `overrides` は、このパッケージが古い `@emnapi/runtime` を参照して動かなくなるのを防ぐためのもの
- `noNonNullAssertion` ルールは無効化されている（EXIF 処理で `!` 演算子を使用するため）
- **クラス指定**: Astro コンポーネントでは `class=` を使う
