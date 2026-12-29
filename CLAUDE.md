# CLAUDE.md

Astro + Cloudflare Workers Assets で作った、日本の写真ギャラリーサイト（https://phantomtype.com）。全ページを静的生成する。

## 開発コマンド

```bash
npm run dev          # 開発サーバー起動（astro dev）
npm run build        # ビルド（astro build、dist/ に出力）
npm run preview      # ビルド後のプレビュー
npm run lint         # Lintチェック
npm run lint:fix     # Lint自動修正
npm run typecheck    # 型チェック（.astro を含む）
npm run deploy       # 型チェック → ビルド → Cloudflare へデプロイ（wrangler deploy）
```

自動テストはない。変更したら `npm run lint` と `npm run typecheck` を実行し、ページの表示や生成に関わる変更では `npm run build` も実行する。

## 写真

- `src/assets/pics/[city]/[location]/` に JPG を置く。EXIF と LQIP はビルド時に `src/lib/photos.ts` が読み取るため、ほかの操作は不要
- 写真は gitignore 対象。新しい clone や worktree には含まれず、1枚もないとビルドが止まる
- ファイル名が英数字だけの写真は、タイトルと alt に `[location]` の名前が使われる
- EXIF のない写真は一覧に表示されず、ビルドのログにファイル名が出る
- ファイル名は NFC にする。Cloudflare は NFC の URL で配信するため、NFD だと本番で 500 エラーになる。NFD のファイルがあるとビルドが止まる

## Yusuke ページのコンテンツ

- キャリア: `src/content/career/*.md`。項目は `src/content.config.ts` を参照。`endDate` を省くと「現在」と表示される。`color` はカード左端の線の色。本文は必須で、一覧の行を開くと表示される
- メモ: `src/content/notes/*.md`。`/yusuke/notes/:slug` で公開される
- 外部ブログ記事: `src/yusuke/blog.ts` に1行で追加する。新しいサイトは `icons` にも登録する
- パーソナル: `src/yusuke/personal-data.ts`

## 実装上の決まり

- UI フレームワークは使わない。クライアント側の処理は `<script>` に素の TypeScript で書く
- ページ遷移はブラウザ標準の `@view-transition` を使う。`ClientRouter` は使わないため、`<script>` はページを開くたびに実行され、`astro:page-load` は発生しない
- リンクに写真のファイル名を入れるときは `encodeURIComponent()` を使う
- URL は末尾スラッシュなしに統一する（`astro.config.mjs` の `trailingSlash` と `wrangler.jsonc` の `html_handling`）
