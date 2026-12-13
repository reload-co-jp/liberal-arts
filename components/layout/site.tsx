import Link from "next/link"
import type { FC, ReactNode } from "react"
import { site } from "@/lib/site"
import { css } from "@/lib/style/css"
import { mq } from "@/lib/style/tokens"

export const NAV_ITEMS = [
  { href: "/disciplines/", label: "学問分野" },
  { href: "/topics/", label: "横断テーマ" },
  { href: "/courses/", label: "コース" },
  { href: "/lectures/", label: "講義" },
  { href: "/dictionary/", label: "辞典" },
  { href: "/exercises/", label: "演習" },
  { href: "/progress/", label: "学習記録" },
  { href: "/search/", label: "検索" },
] as const

const header = css(
  "site-header",
  `
  & { background: var(--color-surface); border-bottom: 1px solid var(--color-border); }
  & .la-site-header-inner {
    max-width: var(--width-page); margin: 0 auto; padding: 0.75rem 1rem 0;
    display: flex; flex-direction: column; gap: 0.25rem;
  }
  & .la-site-header-brand {
    font-weight: 700; font-size: 1.05rem; color: var(--color-ink); text-decoration: none;
    letter-spacing: 0.04em;
  }
  & nav ul {
    list-style: none; padding: 0; display: flex; gap: 0.25rem;
    overflow-x: auto; scrollbar-width: none; -webkit-overflow-scrolling: touch;
  }
  & nav ul::-webkit-scrollbar { display: none; }
  & nav a {
    display: block; padding: 0.5rem 0.6rem; white-space: nowrap; font-size: 0.9rem;
    color: var(--color-muted); text-decoration: none; border-bottom: 2px solid transparent;
  }
  & nav a:hover { color: var(--color-ink); border-bottom-color: var(--color-border); }
  ${mq.md} {
    & .la-site-header-inner { flex-direction: row; align-items: center; justify-content: space-between; padding: 0 1.5rem; }
    & nav a { padding: 1rem 0.6rem; }
  }
`
)

export const SiteHeader: FC = () => (
  <header className={header.className}>
    <header.Style />
    <a className="la-skip-link" href="#main">
      本文へ移動
    </a>
    <div className={header.part("inner")}>
      <Link href="/" className={header.part("brand")}>
        {site.name}
      </Link>
      <nav aria-label="主要なメニュー">
        <ul>
          {NAV_ITEMS.map((item) => (
            <li key={item.href}>
              <Link href={item.href}>{item.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  </header>
)

const footer = css(
  "site-footer",
  `
  & { margin-top: auto; border-top: 1px solid var(--color-border); background: var(--color-surface);
      font-size: 0.85rem; color: var(--color-muted); }
  & .la-site-footer-inner { max-width: var(--width-page); margin: 0 auto; padding: 1.5rem 1rem;
      display: grid; gap: 0.75rem; }
  & ul { list-style: none; padding: 0; display: flex; flex-wrap: wrap; gap: 0.25rem 1rem; }
  & a { color: var(--color-muted); }
  ${mq.md} { & .la-site-footer-inner { padding: 2rem 1.5rem; } }
`
)

export const SiteFooter: FC = () => (
  <footer className={footer.className}>
    <footer.Style />
    <div className={footer.part("inner")}>
      <ul>
        <li>
          <Link href="/abilities/">6つの能力</Link>
        </li>
        <li>
          <Link href="/resources/">参考文献</Link>
        </li>
        <li>
          <Link href="/about/">このサイトについて</Link>
        </li>
      </ul>
      <p>&copy; {site.name}</p>
    </div>
  </footer>
)

const container = css(
  "container",
  `
  & { width: 100%; max-width: var(--width-page); margin: 0 auto; padding: 1.5rem 1rem 3rem; }
  ${mq.md} { & { padding: 2rem 1.5rem 4rem; } }
`
)

export const Container: FC<{ children: ReactNode }> = ({ children }) => (
  <div className={container.className}>
    <container.Style />
    {children}
  </div>
)

const pageHeader = css(
  "page-header",
  `
  & { margin-bottom: 2rem; display: grid; gap: 0.75rem; }
  & .la-page-header-kicker { font-size: 0.85rem; color: var(--color-muted); font-weight: 600; letter-spacing: 0.05em; }
  & h1 { font-size: 1.6rem; }
  & .la-page-header-lead { color: var(--color-muted); max-width: var(--width-prose); }
  ${mq.md} { & h1 { font-size: 2rem; } }
`
)

export const PageHeader: FC<{
  kicker?: ReactNode
  title: ReactNode
  lead?: ReactNode
  children?: ReactNode
}> = ({ kicker, title, lead, children }) => (
  <div className={pageHeader.className}>
    <pageHeader.Style />
    {kicker && <p className={pageHeader.part("kicker")}>{kicker}</p>}
    <h1>{title}</h1>
    {lead && <p className={pageHeader.part("lead")}>{lead}</p>}
    {children}
  </div>
)
