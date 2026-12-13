import Link from "next/link"
import type { FC, ReactNode } from "react"
import type { Entry } from "@/lib/content/loader"
import { hrefOf } from "@/lib/content/repository"
import { CONTENT_LABELS } from "@/lib/content/schema"
import { css } from "@/lib/style/css"
import { mq } from "@/lib/style/tokens"
import { LevelBadge } from "./badges"

const s = css(
  "entry-list",
  `
  & { list-style: none; padding: 0; display: grid; gap: 0.75rem; }
  ${mq.md} { &.la-entry-list-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  & li { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius);
    padding: 0.9rem 1rem; display: grid; gap: 0.3rem; position: relative; }
  & li:hover { border-color: var(--color-accent); }
  & .la-entry-list-head { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; font-size: 0.78rem; color: var(--color-muted); }
  & .la-entry-list-title { font-weight: 700; font-size: 1rem; color: var(--color-ink); text-decoration: none; }
  & .la-entry-list-title::after { content: ""; position: absolute; inset: 0; }
  & .la-entry-list-desc { font-size: 0.875rem; color: var(--color-muted); line-height: 1.65; }
  & .la-entry-list-note { font-size: 0.85rem; color: var(--color-ink); border-left: 3px solid var(--color-border); padding-left: 0.5rem; }
`
)

export type ListItem = { entry: Entry; note?: ReactNode; label?: ReactNode }

/** コンテンツのカード一覧。カード全体がリンクになる */
export const EntryList: FC<{
  items: (Entry | ListItem)[]
  showType?: boolean
  grid?: boolean
  empty?: ReactNode
}> = ({ items, showType = false, grid = false, empty }) => {
  if (items.length === 0) return empty ? <p>{empty}</p> : null
  return (
    <ul className={`${s.className} ${grid ? s.part("grid") : ""}`}>
      <s.Style />
      {items.map((item) => {
        const { entry, note, label } =
          "entry" in item
            ? item
            : { entry: item, note: undefined, label: undefined }
        const d = entry.data
        return (
          <li key={d.id}>
            <div className={s.part("head")}>
              {showType && <span>{CONTENT_LABELS[entry.type]}</span>}
              {"level" in d && <LevelBadge level={d.level} />}
              {label}
            </div>
            <Link href={hrefOf(entry)} className={s.part("title")}>
              {d.title}
            </Link>
            {"description" in d && (
              <p className={s.part("desc")}>
                {entry.type === "dictionary"
                  ? (entry as Entry<"dictionary">).data.definition
                  : d.description}
              </p>
            )}
            {note && <p className={s.part("note")}>{note}</p>}
          </li>
        )
      })}
    </ul>
  )
}
