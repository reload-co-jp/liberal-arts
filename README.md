# 秋葉原教養大学

幅広い学問分野の知識を体系的に学び、未知の事象を理解・分析・説明するための能力を身につける、一般公開型の教育サイトです。
設計方針は [docs/design-principles.md](docs/design-principles.md) を参照してください。

- Next.js（App Router / 静的書き出し）+ React + TypeScript
- コンテンツは **JSON（メタデータ・関連）と MDX（本文）のみ** で管理（データベースなし）
- Zod によるスキーマ定義・ビルド時の整合性検証
- CSS-in-JS（`lib/style/css.tsx`：React 19 の `<style href precedence>` を使うゼロランタイム方式。Tailwind 不使用）

## スクリプト

| コマンド                                       | 説明                                                         |
| ---------------------------------------------- | ------------------------------------------------------------ |
| `pnpm dev`                                     | 開発サーバー                                                 |
| `pnpm validate`                                | 全コンテンツ（下書き含む）の整合性検証。`build` 前に自動実行 |
| `pnpm build`                                   | 静的サイトを `out/` に出力                                   |
| `pnpm schema`                                  | Zod 定義から `schemas/*.schema.json` を再生成                |
| `pnpm test`                                    | テスト（検証ロジック・採点・スキーマが最新かどうか）         |
| `pnpm lint` / `pnpm typecheck` / `pnpm format` | 静的チェック・整形                                           |

`SHOW_DRAFTS=1 pnpm dev` で下書き（`status` が `draft` / `review`）も表示されます。

## ディレクトリ構成

```
content/
  taxonomy/      能力・学習レベル・領域・評価観点（JSON）
  disciplines/   学問分野           <slug>.json
  lectures/      講義               <slug>.json + <slug>.mdx
  dictionary/    辞典               <slug>.json + <slug>.mdx
  exercises/     演習               <slug>.json + <slug>.mdx（問題文）+ <slug>.explanation.mdx（解説）
  courses/       コース             <slug>.json
  topics/        横断テーマ         <slug>.json + <slug>.mdx
  resources/     参考文献・出典     <slug>.json
schemas/         JSON Schema（生成物。エディタ補完用）
lib/content/     スキーマ・読み込み・検証・データ取得
lib/progress/    採点・学習記録（ブラウザの localStorage）
components/      表示コンポーネント（mdx/ は本文用の共通コンポーネント）
app/             ページ
```

## コンテンツの追加

アプリケーションコードの変更は不要です。

1. 種別ごとのディレクトリに `<slug>.json`（必要なら `<slug>.mdx`）を追加する。ファイル名は slug と一致させる。
2. `id` は種別の接頭辞 + 4桁の固定 ID（`dsc_` `lec_` `dic_` `exr_` `crs_` `top_` `res_`）。**参照はすべて ID で行う**ため、slug（URL）を変えても参照は壊れません。
3. `"$schema": "../../schemas/<種別>.schema.json"` を書くとエディタで補完・検証が効きます。
4. `pnpm validate` で確認する。

### 検証される内容

- JSON の構造（必須項目・型・形式）、ID と slug の一意性、ファイル名と slug の一致
- JSON と MDX の対応（本文の欠落・対応する JSON のない MDX）
- 参照先の存在・種別、**公開コンテンツから非公開コンテンツへの参照の禁止**
- 能力・レベル・領域・評価観点が taxonomy に定義されていること
- 学問分野の親子関係の循環、選択問題の正答・穴埋めの空欄の整合
- MDX：構文、許可されたコンポーネントのみ使用、`import`/`export`・JS 式の禁止、本文中の参照 ID

### MDX で使えるコンポーネント

| コンポーネント                                                  | 用途                                                |
| --------------------------------------------------------------- | --------------------------------------------------- |
| `<Term id="dic_0001">演繹</Term>`                               | 専門用語 → 辞典へのリンク（定義をツールチップ表示） |
| `<Cite id="res_0001" page="12" />`                              | 出典                                                |
| `<Ref id="lec_0001">講義名</Ref>`                               | 他コンテンツへのリンク                              |
| `<Claim kind="fact \| theory \| hypothesis \| interpretation">` | 事実・学説・仮説・解釈の区別                        |
| `<Note>` `<Example>` `<Check>` `<Think>`                        | 注意・具体例・理解度確認・発展的な考察              |
| `<Advanced>`                                                    | 専門的な補足（折りたたみ）                          |
| `<Blank id="A" />`                                              | 演習の穴埋め空欄（演習の問題文のみ）                |

本文内の波括弧は `\{ \}` とエスケープしてください。MDX は Prettier の整形対象外です（JSX ブロック内のリストが壊れるため）。

### 関連づけ

- 各コンテンツの `related`（`see-also` / `prerequisite` / `application` / `example` / `contrast` / `background`）で明示的に関連づけます。
- 関係は**双方向に解決**されます（A → B を書けば B のページにも A が表示される）。講義の前提講義、辞典の上位・下位概念なども逆方向が自動で表示されます。

### 演習と評価

- 形式：`choice`（選択）/ `truefalse`（正誤）/ `fill`（穴埋め）/ `short`（短文記述）/ `essay`（論述）/ `modeling`（モデル化）
- 選択・正誤・穴埋めは自動採点（客観評価）、記述系は問題ごとの評価基準（`rubric`）による自己評価。
- 正答や評価基準を変えたら `gradingVersion` を上げてください。学習記録は版ごとに保存されるため、過去の結果は影響を受けません。
- 学習記録はブラウザの localStorage にのみ保存され、能力別・評価方式別（客観／自己）・知識理解／応用別に集計されます。3問未満の集計は「参考値」と表示します。

## 公開

`main` への push で GitHub Pages にデプロイされます（`.github/workflows/deploy.yml`）。
独自ドメイン **https://la.reload.co.jp** で公開します（`public/CNAME`）。公開 URL は `lib/site.ts`（`NEXT_PUBLIC_SITE_URL` で上書き可）で設定しています。

初回のみ以下が必要です。

1. DNS：`la.reload.co.jp` の CNAME レコードを `reload-co-jp.github.io` に向ける
2. リポジトリの Settings → Pages：Source を「GitHub Actions」、Custom domain に `la.reload.co.jp` を設定し、DNS 確認後に「Enforce HTTPS」を有効にする
