/**
 * MDX 本文で使える共通コンポーネント。
 * 一覧と参照規則は lib/content/mdx-rules.ts と一致させる（検証でも使用）。
 */
import Link from "next/link"
import type { FC, ReactNode } from "react"
import { CLAIM_KINDS, type MdxComponentName } from "@/lib/content/mdx-rules"
import { getById, getTyped, hrefOf } from "@/lib/content/repository"
import { css } from "@/lib/style/css"
import { headingId, textOf } from "./heading"

const s = css(
  "mdx",
  `
  & .la-mdx-term { text-decoration: underline dotted; text-decoration-thickness: 1px; text-underline-offset: 0.25em; }
  & .la-mdx-term:hover { text-decoration-style: solid; }
  & .la-mdx-cite { font-size: 0.78em; vertical-align: 0.1em; white-space: nowrap; margin-left: 0.15em; }
  & .la-mdx-block { margin: 1.5rem 0; padding: 0.9rem 1.1rem; border-radius: var(--radius); border-left: 4px solid; }
  & .la-mdx-block > :first-child { margin-top: 0; }
  & .la-mdx-block-label { display: block; font-size: 0.78rem; font-weight: 700; letter-spacing: 0.05em; margin-bottom: 0.25rem; }
  & .la-mdx-note { background: var(--color-warn-soft); border-color: #d8b35c; }
  & .la-mdx-note .la-mdx-block-label { color: var(--color-warn); }
  & .la-mdx-example { background: var(--color-surface); border-color: var(--color-border); border: 1px solid var(--color-border); border-left-width: 4px; }
  & .la-mdx-example .la-mdx-block-label { color: var(--color-muted); }
  & .la-mdx-check { background: var(--color-ok-soft); border-color: var(--color-ok); }
  & .la-mdx-check .la-mdx-block-label { color: var(--color-ok); }
  & .la-mdx-think { background: var(--color-accent-soft); border-color: var(--color-accent); }
  & .la-mdx-think .la-mdx-block-label { color: var(--color-accent); }
  & details.la-mdx-advanced { border: 1px dashed var(--color-subtle); border-left: 4px solid var(--color-subtle); }
  & details.la-mdx-advanced summary { cursor: pointer; font-size: 0.85rem; font-weight: 700; color: var(--color-muted); }
  & details.la-mdx-advanced[open] summary { margin-bottom: 0.5rem; }
  & .la-mdx-claim { position: relative; margin: 1.25rem 0; padding: 0.25rem 0 0.25rem 1rem; border-left: 3px solid var(--color-border); }
  & .la-mdx-claim-kind { display: inline-block; font-size: 0.72rem; font-weight: 700; padding: 0 0.4rem; border-radius: 4px; margin-bottom: 0.25rem; border: 1px solid currentColor; }
  & .la-mdx-claim-fact { color: var(--color-ok); }
  & .la-mdx-claim-theory { color: var(--color-accent); }
  & .la-mdx-claim-hypothesis { color: var(--color-warn); }
  & .la-mdx-claim-interpretation { color: #6a3d9a; }
  & .la-mdx-claim > div { color: var(--color-ink); }
  & .la-mdx-blank { display: inline-block; min-width: 3.5em; padding: 0 0.5em; margin: 0 0.15em; border-bottom: 2px solid var(--color-ink); text-align: center; font-weight: 700; }
`
)

const Term: FC<{ id: string; children?: ReactNode }> = ({ id, children }) => {
  const e = getTyped("dictionary", id)
  if (!e) return <>{children}</>
  return (
    <Link href={hrefOf(e)} className={s.part("term")} title={e.data.definition}>
      {children ?? e.data.title}
    </Link>
  )
}

const Cite: FC<{ id: string; page?: string }> = ({ id, page }) => {
  const r = getTyped("resource", id)
  if (!r) return null
  const author = r.data.authors[0].split(/\s+/).at(-1)
  return (
    <Link
      href={hrefOf(r)}
      className={s.part("cite")}
      title={`${r.data.authors.join(", ")}『${r.data.title}』(${r.data.year})`}
    >
      [{author} {r.data.year}
      {page ? `, p.${page}` : ""}]
    </Link>
  )
}

const Ref: FC<{ id: string; children?: ReactNode }> = ({ id, children }) => {
  const e = getById(id)
  if (!e) return <>{children}</>
  return <Link href={hrefOf(e)}>{children ?? e.data.title}</Link>
}

const Block: FC<{ kind: string; label: string; children: ReactNode }> = ({
  kind,
  label,
  children,
}) => (
  <aside className={`${s.part("block")} ${s.part(kind)}`}>
    <span className={s.part("block-label")}>{label}</span>
    {children}
  </aside>
)

const Claim: FC<{ kind: keyof typeof CLAIM_KINDS; children: ReactNode }> = ({
  kind,
  children,
}) => (
  <div className={s.part("claim")}>
    <span className={`${s.part("claim-kind")} ${s.part(`claim-${kind}`)}`}>
      {CLAIM_KINDS[kind]}
    </span>
    <div>{children}</div>
  </div>
)

const Advanced: FC<{ children: ReactNode; title?: string }> = ({
  children,
  title = "専門的な補足",
}) => (
  <details className={`${s.part("block")} ${s.part("advanced")}`}>
    <summary>{title}</summary>
    {children}
  </details>
)

const Blank: FC<{ id: string }> = ({ id }) => (
  <span className={s.part("blank")} aria-label={`空欄${id}`}>
    {id}
  </span>
)

const H2: FC<{ children: ReactNode }> = ({ children }) => (
  <h2 id={headingId(textOf(children))}>{children}</h2>
)
const H3: FC<{ children: ReactNode }> = ({ children }) => (
  <h3 id={headingId(textOf(children))}>{children}</h3>
)

export const mdxComponents: Record<MdxComponentName, FC<never>> &
  Record<string, FC<never>> = {
  Term,
  Cite,
  Ref,
  Claim,
  Note: ({ children }: { children: ReactNode }) => (
    <Block kind="note" label="注意">
      {children}
    </Block>
  ),
  Example: ({ children }: { children: ReactNode }) => (
    <Block kind="example" label="具体例">
      {children}
    </Block>
  ),
  Check: ({ children }: { children: ReactNode }) => (
    <Block kind="check" label="理解度確認">
      {children}
    </Block>
  ),
  Think: ({ children }: { children: ReactNode }) => (
    <Block kind="think" label="発展的な考察">
      {children}
    </Block>
  ),
  Advanced,
  Blank,
  h2: H2,
  h3: H3,
}

export const MdxStyle = s.Style
export const mdxScopeClass = s.className
