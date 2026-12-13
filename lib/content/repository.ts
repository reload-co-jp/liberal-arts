/**
 * 共通データ取得処理。ページはこのモジュール経由でのみコンテンツにアクセスする。
 *
 * - 初回呼び出し時に content/ を読み込み、検証エラーがあれば例外を投げる（= ビルド失敗）。
 * - 公開状態が published のものだけを返す。SHOW_DRAFTS=1 のときは下書きも返す。
 * - 参照はすべて ID で行い、URL は slug から組み立てる（URL と ID の分離）。
 */
import path from "node:path"
import { referencesOf, type Edge, type RefField } from "./graph"
import { readContent, type Entry, type Taxonomy } from "./loader"
import {
  CONTENT_DIRS,
  typeOfId,
  type ContentByType,
  type ContentType,
} from "./schema"
import { formatIssues, validateRepository } from "./validate"

export const CONTENT_ROOT = path.join(process.cwd(), "content")

export class ContentValidationError extends Error {}

type Repository = {
  taxonomy: Taxonomy
  entries: Entry[]
  byId: Map<string, Entry>
  outgoing: Map<string, Edge[]>
  incoming: Map<string, Edge[]>
}

let cache: Repository | undefined

const showDrafts = () => process.env.SHOW_DRAFTS === "1"

export const loadRepository = (root = CONTENT_ROOT): Repository => {
  const { repo, issues } = readContent(root)
  const all = [...issues, ...validateRepository(repo)]
  if (all.length > 0) {
    throw new ContentValidationError(
      `コンテンツの検証で ${all.length} 件の問題が見つかった:\n${formatIssues(all)}`
    )
  }
  const visible = repo.entries.filter(
    (e) => showDrafts() || e.data.status === "published"
  )
  const byId = new Map(visible.map((e) => [e.data.id, e]))
  const outgoing = new Map<string, Edge[]>()
  const incoming = new Map<string, Edge[]>()
  for (const entry of visible) {
    for (const edge of referencesOf(entry)) {
      if (!byId.has(edge.to)) continue
      outgoing.set(edge.from, [...(outgoing.get(edge.from) ?? []), edge])
      incoming.set(edge.to, [...(incoming.get(edge.to) ?? []), edge])
    }
  }
  return { taxonomy: repo.taxonomy, entries: visible, byId, outgoing, incoming }
}

const repo = (): Repository => {
  if (!cache || process.env.NODE_ENV === "development") cache = loadRepository()
  return cache
}

/* ------------------------------------------------------------------ */
/* 取得                                                                */
/* ------------------------------------------------------------------ */

export const getTaxonomy = () => repo().taxonomy

export const getAll = <T extends ContentType>(type: T): Entry<T>[] =>
  repo().entries.filter((e): e is Entry<T> => e.type === type)

export const getById = (id: string): Entry | undefined => repo().byId.get(id)

export const getTyped = <T extends ContentType>(
  type: T,
  id: string
): Entry<T> | undefined => {
  const e = repo().byId.get(id)
  return e?.type === type ? (e as Entry<T>) : undefined
}

export const getBySlug = <T extends ContentType>(
  type: T,
  slug: string
): Entry<T> | undefined => getAll(type).find((e) => e.data.slug === slug)

export const resolveMany = <T extends ContentType>(
  type: T,
  ids: readonly string[]
): Entry<T>[] =>
  ids
    .map((id) => getTyped(type, id))
    .filter((e): e is Entry<T> => e !== undefined)

/** このコンテンツを参照しているもの（逆参照） */
export const getIncoming = (
  id: string,
  opts: { fields?: RefField[]; type?: ContentType } = {}
): Entry[] => {
  const edges = (repo().incoming.get(id) ?? []).filter(
    (e) =>
      (!opts.fields || opts.fields.includes(e.field)) &&
      (!opts.type || typeOfId(e.from) === opts.type)
  )
  return unique(edges.map((e) => repo().byId.get(e.from)!))
}

export const getOutgoing = (
  id: string,
  opts: { fields?: RefField[]; type?: ContentType } = {}
): Entry[] => {
  const edges = (repo().outgoing.get(id) ?? []).filter(
    (e) =>
      (!opts.fields || opts.fields.includes(e.field)) &&
      (!opts.type || typeOfId(e.to) === opts.type)
  )
  return unique(edges.map((e) => repo().byId.get(e.to)!))
}

/** 双方向の関連（related の順方向・逆方向）を、関係の種類つきで返す */
export const getRelated = (
  id: string
): { entry: Entry; kind: string; direction: "out" | "in"; note?: string }[] => {
  const self = repo().byId.get(id)
  const out =
    self && "related" in self.data
      ? self.data.related
          .filter((r) => repo().byId.has(r.id))
          .map((r) => ({
            entry: repo().byId.get(r.id)!,
            kind: r.kind,
            direction: "out" as const,
            note: r.note,
          }))
      : []
  const inc = (repo().incoming.get(id) ?? [])
    .filter((e) => e.field === "related")
    .filter((e) => !out.some((o) => o.entry.data.id === e.from))
    .map((e) => ({
      entry: repo().byId.get(e.from)!,
      kind: e.kind ?? "see-also",
      direction: "in" as const,
    }))
  return [...out, ...inc]
}

/** 本文の <Term> と JSON の terms を合わせた、講義・テーマで使われている用語 */
export const getTermsUsed = (entry: Entry<"lecture"> | Entry<"topic">) =>
  getOutgoing(entry.data.id, {
    fields: ["terms", "body"],
    type: "dictionary",
  }) as Entry<"dictionary">[]

/** 学問分野とその下位分野すべての ID */
export const getDisciplineTree = (id: string): string[] => {
  const children = getAll("discipline").filter((d) => d.data.parent === id)
  return [id, ...children.flatMap((c) => getDisciplineTree(c.data.id))]
}

/** 上位分野をルートから順に返す */
export const getDisciplineAncestors = (id: string): Entry<"discipline">[] => {
  const result: Entry<"discipline">[] = []
  let current = getTyped("discipline", id)?.data.parent
  while (current) {
    const d = getTyped("discipline", current)
    if (!d) break
    result.unshift(d)
    current = d.data.parent
  }
  return result
}

/* ------------------------------------------------------------------ */
/* URL                                                                 */
/* ------------------------------------------------------------------ */

export const hrefOf = (entry: Entry): string =>
  entry.type === "resource"
    ? `/resources/#${entry.data.slug}`
    : `/${CONTENT_DIRS[entry.type]}/${entry.data.slug}/`

export const titleOf = (entry: Entry): string => entry.data.title

const unique = <T extends { data: { id: string } }>(list: T[]): T[] => {
  const seen = new Set<string>()
  return list.filter((e) => {
    if (seen.has(e.data.id)) return false
    seen.add(e.data.id)
    return true
  })
}

export type { Entry, ContentByType }
