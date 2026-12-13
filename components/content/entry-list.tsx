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
  & { list-style: none; padding: 0; display: grid; gap: 1rem; }
  ${mq.md} { &.la-entry-list-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  ${mq.lg} { &.la-entry-list-grid3 { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
  & li { background: var(--color-surface); border-radius: var(--radius); box-shadow: var(--shadow-card);
    padding: 1.1rem 1.25rem 1rem; display: grid; gap: 0.35rem; position: relative; overflow: hidden;
    transition: box-shadow 0.2s, transform 0.2s; align-content: start; }
  & li::before { content: ""; position: absolute; inset: 0 0 auto; height: 3px; background: var(--gradient-line); }
  & li:hover { box-shadow: var(--shadow-hover); transform: translateY(-2px); }
  & .la-entry-list-head { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; font-size: 0.75rem; color: var(--color-muted); }
  & .la-entry-list-type { font-family: var(--font-en); font-weight: 700; color: var(--color-accent); letter-spacing: 0.08em; }
  & .la-entry-list-title { font-family: var(--font-serif); font-weight: 600; font-size: 1.05rem; line-height: 1.6;
    letter-spacing: 0.04em; color: var(--color-ink); text-decoration: none; }
  & .la-entry-list-title::after { content: ""; position: absolute; inset: 0; }
  & .la-entry-list-desc { font-size: 0.85rem; color: var(--color-muted); line-height: 1.75; }
  & .la-entry-list-note { font-size: 0.82rem; color: var(--color-ink); border-left: 3px solid var(--color-grad-end); padding-left: 0.5rem; }
  & .la-entry-list-more { justify-self: end; display: inline-flex; align-items: center; gap: 0.5rem; margin-top: 0.25rem;
    font-size: 0.75rem; font-weight: 700; color: var(--color-accent); letter-spacing: 0.06em; }
  & .la-entry-list-more::after { content: "→"; display: inline-grid; place-items: center; width: 1.6rem; height: 1.6rem;
    border: 1px solid var(--color-accent); border-radius: 50%; font-size: 0.7rem; transition: background 0.2s, color 0.2s; }
  & li:hover .la-entry-list-more::after { background: var(--color-accent); color: #fff; }
`
)

export type ListItem = { entry: Entry; note?: ReactNode; label?: ReactNode }

/** コンテンツのカード一覧。カード全体がリンクになる */
export const EntryList: FC<{
  items: (Entry | ListItem)[]
  showType?: boolean
  grid?: boolean | 3
  empty?: ReactNode
}> = ({ items, showType = false, grid = false, empty }) => {
  if (items.length === 0) return empty ? <p>{empty}</p> : null
  return (
    <ul
      className={[
        s.className,
        grid && s.part("grid"),
        grid === 3 && s.part("grid3"),
      ]
        .filter(Boolean)
        .join(" ")}
    >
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
              {showType && (
                <span className={s.part("type")}>
                  {CONTENT_LABELS[entry.type]}
                </span>
              )}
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
            <span className={s.part("more")} aria-hidden>
              詳しくみる
            </span>
          </li>
        )
      })}
    </ul>
  )
}
