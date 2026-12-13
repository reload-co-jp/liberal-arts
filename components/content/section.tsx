import type { FC, ReactNode } from "react"
import { css } from "@/lib/style/css"
import { mq } from "@/lib/style/tokens"

const s = css(
  "section",
  `
  & { margin-top: 3rem; display: grid; gap: 1.25rem; }
  & > .la-section-head { display: grid; gap: 0.4rem; }
  & > .la-section-head h2 { font-family: var(--font-serif); font-weight: 600; font-size: 1.3rem; letter-spacing: 0.06em; line-height: 1.5; }
  & > .la-section-head .la-section-en { font-family: var(--font-en); font-weight: 700; font-size: 0.72rem; letter-spacing: 0.18em;
      color: var(--color-accent); text-transform: uppercase; }
  & > .la-section-head::after { content: ""; width: 2.5rem; height: 3px; background: var(--gradient-line); margin-top: 0.2rem; }
  & > .la-section-lead { color: var(--color-muted); font-size: 0.9rem; margin-top: -0.25rem; }
  &.la-section-center > .la-section-head { justify-items: center; text-align: center; }
  &.la-section-center > .la-section-head::after { display: none; }
  &.la-section-center > .la-section-head .la-section-en { order: 2; padding-bottom: 0.3rem; position: relative; }
  &.la-section-center > .la-section-head .la-section-en::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 3px; background: var(--gradient-line); }
  &.la-section-center > .la-section-lead { text-align: center; }
  &.la-section-center > .la-section-head h2 { font-size: 1.6rem; }
  ${mq.md} {
    & > .la-section-head h2 { font-size: 1.45rem; }
    &.la-section-center { margin-top: 5rem; }
    &.la-section-center > .la-section-head h2 { font-size: 2rem; }
  }
`
)

export const Section: FC<{
  title: ReactNode
  /** 英字ラベル（例：LECTURES） */
  en?: string
  lead?: ReactNode
  id?: string
  center?: boolean
  children: ReactNode
}> = ({ title, en, lead, id, center = false, children }) => (
  <section
    id={id}
    className={center ? `${s.className} ${s.part("center")}` : s.className}
    aria-labelledby={id ? `${id}-h` : undefined}
  >
    <s.Style />
    <div className={s.part("head")}>
      <h2 id={id ? `${id}-h` : undefined}>{title}</h2>
      {en && (
        <span className={s.part("en")} aria-hidden>
          {en}
        </span>
      )}
    </div>
    {lead && <p className={s.part("lead")}>{lead}</p>}
    {children}
  </section>
)

const box = css(
  "box",
  `
  & { background: var(--color-surface); border-radius: var(--radius); padding: 1.1rem 1.25rem 1.2rem;
      box-shadow: var(--shadow-card); position: relative; overflow: hidden; }
  &::before { content: ""; position: absolute; inset: 0 0 auto; height: 3px; background: var(--gradient-line); }
  & h2, & h3 { font-size: 0.9rem; margin-bottom: 0.5rem; color: var(--color-accent); letter-spacing: 0.06em; }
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
