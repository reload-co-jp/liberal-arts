import Link from "next/link"
import type { FC } from "react"
import { getTaxonomy, getTyped, hrefOf } from "@/lib/content/repository"
import { css } from "@/lib/style/css"

const s = css(
  "badges",
  `
  & { display: flex; flex-wrap: wrap; gap: 0.375rem; align-items: center; list-style: none; padding: 0; }
  & .la-badges-level, & .la-badges-ability, & .la-badges-tag {
    display: inline-flex; align-items: center; gap: 0.25rem; font-size: 0.78rem; line-height: 1.4;
    padding: 0.2rem 0.6rem; border-radius: 999px; border: 1px solid var(--color-border);
    background: var(--color-surface); color: var(--color-ink); text-decoration: none; white-space: nowrap;
  }
  & .la-badges-level { border-color: var(--color-accent); background: var(--color-accent); color: #fff; font-weight: 700; }
  & .la-badges-ability { background: var(--color-accent-soft); border-color: transparent; color: var(--color-accent); font-weight: 700; }
  & a.la-badges-ability:hover, & a.la-badges-tag:hover { border-color: var(--color-accent); }
  & .la-badges-label { color: var(--color-muted); font-size: 0.75rem; }
`
)

export const LevelBadge: FC<{ level: number }> = ({ level }) => {
  const info = getTaxonomy().levels.find((l) => l.id === level)
  return (
    <span className={s.part("level")} title={info?.description}>
      <s.Style />
      Lv.{level} {info?.name}
    </span>
  )
}

/** 学習レベル・対象能力・分野をまとめて表示する */
export const MetaBadges: FC<{
  level?: number
  abilities?: readonly string[]
  disciplines?: readonly string[]
  abilityLabel?: string
}> = ({
  level,
  abilities = [],
  disciplines = [],
  abilityLabel = "対象能力",
}) => {
  const taxonomy = getTaxonomy()
  return (
    <ul className={s.className}>
      <s.Style />
      {level !== undefined && (
        <li>
          <LevelBadge level={level} />
        </li>
      )}
      {abilities.length > 0 && (
        <li className={s.part("label")}>{abilityLabel}:</li>
      )}
      {abilities.map((id) => {
        const a = taxonomy.abilities.find((x) => x.id === id)
        return (
          <li key={id}>
            <Link
              href={`/abilities/${id}/`}
              className={s.part("ability")}
              title={a?.description}
            >
              {a?.name ?? id}
            </Link>
          </li>
        )
      })}
      {disciplines.length > 0 && <li className={s.part("label")}>分野:</li>}
      {disciplines.map((id) => {
        const d = getTyped("discipline", id)
        return d ? (
          <li key={id}>
            <Link href={hrefOf(d)} className={s.part("tag")}>
              {d.data.title}
            </Link>
          </li>
        ) : null
      })}
    </ul>
  )
}
