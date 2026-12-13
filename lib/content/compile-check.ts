/** MDX 本文が構文として正しいかを、実際にコンパイルして確かめる（表示時と同じ設定） */
import { compile } from "@mdx-js/mdx"
import remarkGfm from "remark-gfm"
import type { Issue, RawRepository } from "./loader"

export const checkMdxSyntax = async (repo: RawRepository): Promise<Issue[]> => {
  const issues: Issue[] = []
  for (const entry of repo.entries) {
    for (const [suffix, source] of Object.entries(entry.mdx)) {
      try {
        await compile(source, { remarkPlugins: [remarkGfm] })
      } catch (e) {
        issues.push({
          file: entry.file.replace(/\.json$/, suffix),
          message: `MDX 構文エラー: ${e instanceof Error ? e.message : String(e)}`,
        })
      }
    }
  }
  return issues
}
