/**
 * 全コンテンツの整合性を検証する。`pnpm validate`（build 前にも自動実行）。
 * 下書きを含むすべてのファイルを対象にする。
 */
import path from "node:path"
import { checkMdxSyntax } from "../lib/content/compile-check"
import { readContent } from "../lib/content/loader"
import { formatIssues, validateRepository } from "../lib/content/validate"

const root = path.join(process.cwd(), "content")
const { repo, issues } = readContent(root)
const all = [
  ...issues,
  ...validateRepository(repo),
  ...(await checkMdxSyntax(repo)),
]

const counts = Object.entries(
  repo.entries.reduce<Record<string, { total: number; published: number }>>(
    (acc, e) => {
      acc[e.type] ??= { total: 0, published: 0 }
      acc[e.type].total += 1
      if (e.data.status === "published") acc[e.type].published += 1
      return acc
    },
    {}
  )
)
  .map(([type, c]) => `${type}: ${c.published}/${c.total}`)
  .join(", ")

if (all.length > 0) {
  console.error(`✗ コンテンツ検証エラー ${all.length} 件\n${formatIssues(all)}`)
  process.exit(1)
}
console.log(`✓ コンテンツ検証 OK（公開/全体 — ${counts}）`)
