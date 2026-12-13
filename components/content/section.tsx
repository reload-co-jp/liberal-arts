import type { FC, ReactNode } from "react"
import { css } from "@/lib/style/css"

const s = css(
  "section",
  `
  & { margin-top: 2.5rem; display: grid; gap: 1rem; }
  & > h2 { font-size: 1.2rem; padding-bottom: 0.4rem; border-bottom: 1px solid var(--color-border); }
  & > .la-section-lead { color: var(--color-muted); font-size: 0.9rem; margin-top: -0.5rem; }
`
)

export const Section: FC<{
  title: ReactNode
  lead?: ReactNode
  id?: string
  children: ReactNode
}> = ({ title, lead, id, children }) => (
  <section
    id={id}
    className={s.className}
    aria-labelledby={id ? `${id}-h` : undefined}
  >
    <s.Style />
    <h2 id={id ? `${id}-h` : undefined}>{title}</h2>
    {lead && <p className={s.part("lead")}>{lead}</p>}
    {children}
  </section>
)

const box = css(
  "box",
  `
  & { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius); padding: 1rem 1.25rem; }
  & h2, & h3 { font-size: 0.95rem; margin-bottom: 0.5rem; }
  & ul, & ol { padding-left: 1.25rem; }
  & li + li { margin-top: 0.25rem; }
`
)

export const Box: FC<{
  title?: ReactNode
  children: ReactNode
  as?: "h2" | "h3"
}> = ({ title, children, as: H = "h2" }) => (
  <div className={box.className}>
    <box.Style />
    {title && <H>{title}</H>}
    {children}
  </div>
)
