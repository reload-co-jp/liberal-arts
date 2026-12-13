/**
 * コンテンツ間の参照（有向辺）を抽出する。
 * 検証（参照先の存在確認）と表示（逆参照・関連コンテンツ）の双方がこの定義を使う。
 */
import type { Entry } from "./loader"
import { scanMdx } from "./mdx-rules"
import type { RelationKind } from "./schema"

export type RefField =
  | "parent"
  | "disciplines"
  | "prerequisites"
  | "terms"
  | "exercises"
  | "lectures"
  | "resources"
  | "similar"
  | "opposite"
  | "broader"
  | "narrower"
  | "sections"
  | "related"
  | "body"

export type Edge = {
  from: string
  to: string
  field: RefField
  kind?: RelationKind
  /** body 参照の場合の MDX 接尾辞と行番号 */
  location?: string
}

export const referencesOf = (entry: Entry): Edge[] => {
  const from = entry.data.id
  const edges: Edge[] = []
  const push = (field: RefField, list: readonly string[] | undefined) => {
    for (const to of list ?? []) edges.push({ from, to, field })
  }

  if ("related" in entry.data) {
    for (const r of entry.data.related) {
      edges.push({ from, to: r.id, field: "related", kind: r.kind })
    }
  }

  switch (entry.type) {
    case "discipline": {
      const d = (entry as Entry<"discipline">).data
      if (d.parent) push("parent", [d.parent])
      break
    }
    case "lecture": {
      const d = (entry as Entry<"lecture">).data
      push("disciplines", d.disciplines)
      push("prerequisites", d.prerequisites)
      push("terms", d.terms)
      push("exercises", d.exercises)
      push("resources", d.resources)
      break
    }
    case "dictionary": {
      const d = (entry as Entry<"dictionary">).data
      push("disciplines", d.disciplines)
      push("similar", d.similar)
      push("opposite", d.opposite)
      push("broader", d.broader)
      push("narrower", d.narrower)
      push("resources", d.resources)
      break
    }
    case "exercise": {
      const d = (entry as Entry<"exercise">).data
      push("disciplines", d.disciplines)
      push("resources", d.resources)
      break
    }
    case "course": {
      const d = (entry as Entry<"course">).data
      push(
        "sections",
        d.sections.flatMap((s) => s.items.map((i) => i.ref))
      )
      break
    }
    case "topic": {
      const d = (entry as Entry<"topic">).data
      push("disciplines", d.disciplines)
      push("lectures", d.lectures)
      push("terms", d.terms)
      push("exercises", d.exercises)
      push("resources", d.resources)
      break
    }
    case "resource":
      break
  }

  for (const [suffix, source] of Object.entries(entry.mdx)) {
    for (const ref of scanMdx(source).refs) {
      edges.push({
        from,
        to: ref.id,
        field: "body",
        location: `${suffix}:${ref.line}`,
      })
    }
  }
  return edges
}
