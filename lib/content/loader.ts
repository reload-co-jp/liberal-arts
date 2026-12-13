/**
 * content/ ディレクトリからJSONとMDXを読み込み、1ファイル単位のスキーマ検証を行う。
 * ファイルをまたぐ検証は validate.ts が行う。
 */
import fs from "node:fs"
import path from "node:path"
import type { z } from "zod"
import {
  CONTENT_DIRS,
  CONTENT_SCHEMAS,
  CONTENT_TYPES,
  MDX_FILES,
  TAXONOMY_SCHEMAS,
  type ContentByType,
  type ContentType,
} from "./schema"

export type Issue = { file: string; message: string }

export type Entry<T extends ContentType = ContentType> = {
  type: T
  data: ContentByType[T]
  /** content/ からの相対パス */
  file: string
  /** MDX 本文。キーは MDX_FILES の接尾辞（".mdx" / ".explanation.mdx"） */
  mdx: Record<string, string>
}

export type Taxonomy = {
  [K in keyof typeof TAXONOMY_SCHEMAS]: z.infer<
    (typeof TAXONOMY_SCHEMAS)[K]
  >["items"]
}

export type RawRepository = {
  taxonomy: Taxonomy
  entries: Entry[]
}

const formatZodError = (error: z.ZodError) =>
  error.issues
    .map((i) => `${i.path.length ? i.path.join(".") : "(root)"}: ${i.message}`)
    .join(" / ")

const readJson = (absPath: string): unknown =>
  JSON.parse(fs.readFileSync(absPath, "utf8"))

export const readContent = (
  root: string
): { repo: RawRepository; issues: Issue[] } => {
  const issues: Issue[] = []
  const rel = (abs: string) => path.relative(root, abs)

  const taxonomy = {} as Taxonomy
  for (const key of Object.keys(TAXONOMY_SCHEMAS) as (keyof Taxonomy)[]) {
    const abs = path.join(root, "taxonomy", `${key}.json`)
    try {
      const parsed = TAXONOMY_SCHEMAS[key].safeParse(readJson(abs))
      if (parsed.success) {
        ;(taxonomy as Record<string, unknown>)[key] = parsed.data.items
      } else {
        issues.push({ file: rel(abs), message: formatZodError(parsed.error) })
        ;(taxonomy as Record<string, unknown>)[key] = []
      }
    } catch (e) {
      issues.push({ file: rel(abs), message: `読み込み失敗: ${String(e)}` })
      ;(taxonomy as Record<string, unknown>)[key] = []
    }
  }

  const entries: Entry[] = []
  for (const type of CONTENT_TYPES) {
    const dir = path.join(root, CONTENT_DIRS[type])
    if (!fs.existsSync(dir)) continue
    const files = fs.readdirSync(dir).filter((f) => !f.startsWith("."))
    const mdxSuffixes = MDX_FILES[type]
    const claimed = new Set<string>()

    for (const file of files.filter((f) => f.endsWith(".json")).sort()) {
      const abs = path.join(dir, file)
      claimed.add(file)
      const slug = file.slice(0, -".json".length)
      let json: unknown
      try {
        json = readJson(abs)
      } catch (e) {
        issues.push({
          file: rel(abs),
          message: `JSON 構文エラー: ${String(e)}`,
        })
        continue
      }
      const parsed = CONTENT_SCHEMAS[type].safeParse(json)
      if (!parsed.success) {
        issues.push({ file: rel(abs), message: formatZodError(parsed.error) })
        continue
      }
      const data = parsed.data as ContentByType[typeof type]
      if (data.slug !== slug) {
        issues.push({
          file: rel(abs),
          message: `ファイル名（${slug}）と slug（${data.slug}）が一致しない`,
        })
      }
      const mdx: Record<string, string> = {}
      for (const suffix of mdxSuffixes) {
        const mdxFile = `${slug}${suffix}`
        const mdxAbs = path.join(dir, mdxFile)
        if (fs.existsSync(mdxAbs)) {
          claimed.add(mdxFile)
          mdx[suffix] = fs.readFileSync(mdxAbs, "utf8")
        } else {
          issues.push({
            file: rel(abs),
            message: `対応する本文 ${CONTENT_DIRS[type]}/${mdxFile} がない`,
          })
        }
      }
      entries.push({ type, data, file: rel(abs), mdx } as Entry)
    }

    for (const file of files) {
      if (!claimed.has(file)) {
        issues.push({
          file: rel(path.join(dir, file)),
          message:
            mdxSuffixes.length === 0
              ? `${type} は JSON のみで管理する。不要なファイル`
              : "対応する JSON がない（ファイル名は slug と一致させる）",
        })
      }
    }
  }

  return { repo: { taxonomy, entries }, issues }
}
