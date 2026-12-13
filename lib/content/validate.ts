/**
 * ファイルをまたぐ整合性検証。
 * - ID・slug の一意性、ID 接頭辞と種別の一致
 * - 参照先の存在・種別・公開状態
 * - 分類（能力・領域・評価観点・レベル）の存在
 * - 学問分野階層の循環
 * - 演習の正答・評価基準の整合
 * - MDX 本文のコンポーネント・参照・禁止構文
 */
import { referencesOf, type RefField } from "./graph"
import type { Entry, Issue, RawRepository } from "./loader"
import { MDX_COMPONENTS, scanMdx, CLAIM_KINDS } from "./mdx-rules"
import { CONTENT_DIRS, ID_PREFIX, typeOfId, type ContentType } from "./schema"

/** 参照フィールドごとに許される参照先の種別 */
const ALLOWED_TARGETS: Record<RefField, readonly ContentType[]> = {
  parent: ["discipline"],
  disciplines: ["discipline"],
  prerequisites: ["lecture"],
  terms: ["dictionary"],
  exercises: ["exercise"],
  lectures: ["lecture"],
  resources: ["resource"],
  similar: ["dictionary"],
  opposite: ["dictionary"],
  broader: ["dictionary"],
  narrower: ["dictionary"],
  sections: ["lecture", "dictionary", "exercise", "topic"],
  related: [
    "discipline",
    "lecture",
    "dictionary",
    "exercise",
    "course",
    "topic",
  ],
  body: [
    "discipline",
    "lecture",
    "dictionary",
    "exercise",
    "course",
    "topic",
    "resource",
  ],
}

export const validateRepository = (repo: RawRepository): Issue[] => {
  const issues: Issue[] = []
  const { taxonomy, entries } = repo
  const add = (entry: Entry | string, message: string) =>
    issues.push({
      file: typeof entry === "string" ? entry : entry.file,
      message,
    })

  /* 分類の一意性 */
  for (const key of Object.keys(taxonomy) as (keyof typeof taxonomy)[]) {
    const seen = new Set<string | number>()
    for (const item of taxonomy[key]) {
      if (seen.has(item.id)) add(`taxonomy/${key}.json`, `ID 重複: ${item.id}`)
      seen.add(item.id)
    }
  }
  const abilityIds = new Set(taxonomy.abilities.map((a) => a.id))
  const areaIds = new Set(taxonomy.areas.map((a) => a.id))
  const criterionIds = new Set(taxonomy.criteria.map((c) => c.id))
  const levelIds = new Set<number>(taxonomy.levels.map((l) => l.id))

  /* ID・slug の一意性と接頭辞 */
  const byId = new Map<string, Entry>()
  const slugs = new Map<string, Entry>()
  for (const entry of entries) {
    const { id, slug } = entry.data
    if (!id.startsWith(`${ID_PREFIX[entry.type]}_`)) {
      add(entry, `ID ${id} の接頭辞が種別 ${entry.type} と一致しない`)
    }
    const dup = byId.get(id)
    if (dup) add(entry, `ID ${id} が ${dup.file} と重複`)
    else byId.set(id, entry)
    const slugKey = `${entry.type}/${slug}`
    const dupSlug = slugs.get(slugKey)
    if (dupSlug) add(entry, `slug ${slug} が ${dupSlug.file} と重複`)
    else slugs.set(slugKey, entry)
  }

  for (const entry of entries) {
    const d = entry.data

    /* 日付 */
    if ("updatedAt" in d && d.updatedAt < d.createdAt) {
      add(entry, "updatedAt が createdAt より前")
    }

    /* 分類 */
    if ("abilities" in d) {
      for (const a of d.abilities) {
        if (!abilityIds.has(a)) add(entry, `未定義の能力: ${a}`)
      }
      if (new Set(d.abilities).size !== d.abilities.length) {
        add(entry, "abilities に重複がある")
      }
    }
    if ("level" in d && !levelIds.has(d.level)) {
      add(entry, `未定義のレベル: ${d.level}`)
    }
    if (entry.type === "discipline") {
      const area = (entry as Entry<"discipline">).data.area
      if (!areaIds.has(area)) add(entry, `未定義の領域: ${area}`)
    }

    /* 参照 */
    const seenRefs = new Set<string>()
    for (const edge of referencesOf(entry)) {
      const where = edge.location
        ? `本文 ${CONTENT_DIRS[entry.type]}/${d.slug}${edge.location}`
        : edge.field
      if (edge.to === d.id) {
        add(entry, `${where}: 自分自身を参照している`)
        continue
      }
      const target = byId.get(edge.to)
      if (!target) {
        add(entry, `${where}: 参照先 ${edge.to} が存在しない`)
        continue
      }
      const targetType = typeOfId(edge.to)
      if (!targetType || !ALLOWED_TARGETS[edge.field].includes(targetType)) {
        add(entry, `${where}: ${edge.to}（${targetType}）は参照できない種別`)
      }
      if (d.status === "published" && target.data.status !== "published") {
        add(
          entry,
          `${where}: 公開コンテンツから非公開の ${edge.to}（${target.data.status}）を参照している`
        )
      }
      if (edge.field !== "body") {
        const key = `${edge.field}:${edge.to}`
        if (seenRefs.has(key)) add(entry, `${where}: ${edge.to} が重複`)
        seenRefs.add(key)
      }
    }

    /* 種別固有 */
    if (entry.type === "exercise") {
      const task = (entry as Entry<"exercise">).data.task
      if (task.format === "choice") {
        const choiceIds = task.choices.map((c) => c.id)
        if (new Set(choiceIds).size !== choiceIds.length) {
          add(entry, "選択肢 ID が重複")
        }
        for (const a of task.answer) {
          if (!choiceIds.includes(a)) add(entry, `正答 ${a} が選択肢にない`)
        }
        if (!task.multiple && task.answer.length !== 1) {
          add(entry, "単一選択問題の正答は1つ")
        }
      }
      if (task.format === "fill") {
        const blankIds = task.blanks.map((b) => b.id)
        if (new Set(blankIds).size !== blankIds.length) {
          add(entry, "空欄 ID が重複")
        }
        const used = scanMdx(entry.mdx[".mdx"] ?? "")
          .attributes.filter((a) => a.component === "Blank" && a.name === "id")
          .map((a) => a.value)
        for (const id of blankIds) {
          if (!used.includes(id))
            add(
              entry,
              `空欄 ${id} が問題文に <Blank id="${id}" /> として現れない`
            )
        }
        for (const id of used) {
          if (!blankIds.includes(id))
            add(
              entry,
              `問題文の <Blank id="${id}" /> が JSON に定義されていない`
            )
        }
      }
      if (
        task.format === "short" ||
        task.format === "essay" ||
        task.format === "modeling"
      ) {
        for (const r of task.rubric) {
          if (!criterionIds.has(r.criterion)) {
            add(entry, `未定義の評価観点: ${r.criterion}`)
          }
        }
        if (task.format === "modeling" && task.fields.length === 0) {
          add(entry, "モデル化課題には回答欄（fields）を定義する")
        }
      }
    }

    if (entry.type === "dictionary") {
      const e = (entry as Entry<"dictionary">).data
      const groups = {
        similar: e.similar,
        opposite: e.opposite,
        broader: e.broader,
        narrower: e.narrower,
      }
      const all = Object.values(groups).flat()
      if (new Set(all).size !== all.length) {
        add(
          entry,
          "類似・対立・上位・下位概念に同じ用語が重複して登録されている"
        )
      }
    }

    /* MDX 本文 */
    for (const [suffix, source] of Object.entries(entry.mdx)) {
      const where = `本文 ${CONTENT_DIRS[entry.type]}/${d.slug}${suffix}`
      if (source.trim().length === 0) add(entry, `${where}: 本文が空`)
      const scan = scanMdx(source)
      for (const esm of scan.esm) {
        add(
          entry,
          `${where}:${esm.line}: import/export は使用できない（${esm.text}）`
        )
      }
      for (const expr of scan.expressions) {
        add(
          entry,
          `${where}:${expr.line}: JS 式は使用できない（${expr.text}）。波括弧は \\{ と書く`
        )
      }
      for (const c of scan.components) {
        if (!(c.name in MDX_COMPONENTS)) {
          add(entry, `${where}:${c.line}: 未定義のコンポーネント <${c.name}>`)
        }
        if (c.name === "Blank" && entry.type !== "exercise") {
          add(entry, `${where}:${c.line}: <Blank> は演習の問題文でのみ使える`)
        }
      }
      for (const a of scan.attributes) {
        if (
          a.component === "Claim" &&
          a.name === "kind" &&
          !(a.value in CLAIM_KINDS)
        ) {
          add(
            entry,
            `${where}:${a.line}: <Claim kind="${a.value}"> は ${Object.keys(CLAIM_KINDS).join(" / ")} のいずれか`
          )
        }
      }
    }
  }

  /* 学問分野階層の循環 */
  for (const entry of entries.filter((e) => e.type === "discipline")) {
    const visited = new Set<string>([entry.data.id])
    let current = (entry as Entry<"discipline">).data.parent
    while (current) {
      if (visited.has(current)) {
        add(
          entry,
          `学問分野の親子関係が循環している（${[...visited, current].join(" → ")}）`
        )
        break
      }
      visited.add(current)
      const parent = byId.get(current)
      current =
        parent?.type === "discipline"
          ? (parent as Entry<"discipline">).data.parent
          : undefined
    }
  }

  return issues
}

export const formatIssues = (issues: Issue[]) =>
  issues.map((i) => `  - ${i.file}: ${i.message}`).join("\n")
