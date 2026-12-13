import type { FC, ReactNode } from "react"
import { css } from "@/lib/style/css"
import { mq } from "@/lib/style/tokens"

const s = css(
  "article-layout",
  `
  & { display: grid; gap: 2rem; }
  & > aside { display: grid; gap: 1rem; align-content: start; font-size: 0.9rem; }
  ${mq.lg} {
    & { grid-template-columns: minmax(0, 1fr) 16rem; gap: 3rem; }
    & > aside { position: sticky; top: 7.5rem; max-height: calc(100dvh - 9rem); overflow-y: auto; }
  }
`
)

/** 本文＋サイドバー（PC では右側に固定、スマートフォンでは本文の前に表示） */
export const ArticleLayout: FC<{ children: ReactNode; aside?: ReactNode }> = ({
  children,
  aside,
}) => (
  <div className={s.className}>
    <s.Style />
    <div>{children}</div>
    {aside && <aside>{aside}</aside>}
  </div>
)

const toc = css(
  "toc",
  `
  & ol { list-style: none; padding: 0; display: grid; gap: 0.3rem; }
  & li.d3 { padding-left: 1rem; font-size: 0.85rem; }
  & a { color: var(--color-muted); text-decoration: none; }
  & a:hover { color: var(--color-accent); text-decoration: underline; }
`
)

export const TableOfContents: FC<{
  headings: { depth: number; text: string; id: string }[]
}> = ({ headings }) =>
  headings.length < 2 ? null : (
    <nav aria-label="目次" className={toc.className}>
      <toc.Style />
      <ol>
        {headings.map((h) => (
          <li key={h.id} className={`d${h.depth}`}>
            <a href={`#${h.id}`}>{h.text}</a>
          </li>
        ))}
      </ol>
    </nav>
  )
