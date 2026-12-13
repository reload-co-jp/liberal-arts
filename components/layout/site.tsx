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
] as const

const header = css(
  "site-header",
  `
  & { position: sticky; top: 0; z-index: 20; background: rgba(255, 255, 255, 0.92);
      backdrop-filter: saturate(1.4) blur(8px); -webkit-backdrop-filter: saturate(1.4) blur(8px);
      box-shadow: 0 1px 0 var(--color-border); }
  & .la-site-header-top { max-width: var(--width-page); margin: 0 auto; padding: 0.6rem 1rem;
      display: flex; align-items: center; justify-content: space-between; gap: 1rem; }
  & .la-site-header-brand { display: grid; line-height: 1.2; text-decoration: none; color: var(--color-accent); }
  & .la-site-header-brand strong { font-family: var(--font-serif); font-weight: 600; font-size: 1.15rem; letter-spacing: 0.1em; }
  & .la-site-header-brand small { font-family: var(--font-en); font-weight: 700; font-size: 0.55rem; letter-spacing: 0.18em; color: var(--color-muted); }
  & .la-site-header-utils { display: flex; align-items: center; gap: 0.5rem; }
  & .la-site-header-utils a { font-size: 0.8rem; font-weight: 700; text-decoration: none; color: var(--color-accent); padding: 0.35rem 0.5rem; }
  & .la-site-header-utils a.la-site-header-cta { background: var(--color-accent); color: #fff; padding: 0.45rem 0.9rem; border-radius: var(--radius); }
  & .la-site-header-utils a.la-site-header-cta:hover { opacity: 0.85; }
  & nav { border-top: 1px solid var(--color-border); }
  & nav ul { list-style: none; padding: 0 0.5rem; margin: 0 auto; max-width: var(--width-page); display: flex;
      overflow-x: auto; scrollbar-width: none; -webkit-overflow-scrolling: touch; }
  & nav ul::-webkit-scrollbar { display: none; }
  & nav li { flex: none; position: relative; }
  & nav li + li::before { content: ""; position: absolute; left: 0; top: 50%; height: 1rem; margin-top: -0.5rem; border-left: 1px solid var(--color-border); }
  & nav a { display: block; padding: 0.7rem 0.9rem; white-space: nowrap; font-size: 0.85rem; font-weight: 700;
      letter-spacing: 0.04em; color: var(--color-accent); text-decoration: none; position: relative; }
  & nav a::after { content: ""; position: absolute; left: 0.9rem; right: 0.9rem; bottom: 0.35rem; height: 2px;
      background: var(--gradient-line); transform: scaleX(0); transition: transform 0.2s; }
  & nav a:hover::after { transform: scaleX(1); }
  ${mq.md} {
    & .la-site-header-top { padding: 0.75rem 1.5rem; }
    & .la-site-header-brand strong { font-size: 1.35rem; }
    & nav ul { justify-content: center; }
    & nav a { padding: 0.8rem 1.4rem; font-size: 0.875rem; }
    & nav a::after { left: 1.4rem; right: 1.4rem; }
  }
`
)

export const SiteHeader: FC = () => (
  <header className={header.className}>
    <header.Style />
    <a className="la-skip-link" href="#main">
      本文へ移動
    </a>
    <div className={header.part("top")}>
      <Link href="/" className={header.part("brand")}>
        <strong>{site.name}</strong>
        <small>AKIHABARA LIBERAL ARTS</small>
      </Link>
      <div className={header.part("utils")}>
        <Link href="/search/">検索</Link>
        <Link href="/progress/">学習記録</Link>
        <Link href="/courses/" className={header.part("cta")}>
          コースで学ぶ
        </Link>
      </div>
    </div>
    <nav aria-label="主要なメニュー">
      <ul>
        {NAV_ITEMS.map((item) => (
          <li key={item.href}>
            <Link href={item.href}>{item.label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  </header>
)

const footer = css(
  "site-footer",
  `
  & { margin-top: auto; background: var(--color-accent); color: #fff; font-size: 0.85rem; position: relative; }
  &::before { content: ""; position: absolute; inset: 0 0 auto; height: 4px; background: var(--gradient-line); }
  & .la-site-footer-inner { max-width: var(--width-page); margin: 0 auto; padding: 2.5rem 1rem 2rem; display: grid; gap: 2rem; }
  & .la-site-footer-brand strong { display: block; font-family: var(--font-serif); font-weight: 600; font-size: 1.3rem; letter-spacing: 0.1em; }
  & .la-site-footer-brand small { font-family: var(--font-en); font-weight: 700; font-size: 0.6rem; letter-spacing: 0.18em; opacity: 0.7; }
  & .la-site-footer-brand p { margin-top: 0.75rem; opacity: 0.8; font-size: 0.8rem; max-width: 26rem; }
  & .la-site-footer-cols { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.5rem; }
  & h2 { font-family: var(--font-en); font-size: 0.7rem; letter-spacing: 0.18em; opacity: 0.7; margin-bottom: 0.5rem; }
  & ul { list-style: none; padding: 0; display: grid; gap: 0.35rem; }
  & a { color: #fff; text-decoration: none; }
  & a:hover { text-decoration: underline; }
  & .la-site-footer-copy { font-family: var(--font-en); font-size: 0.7rem; letter-spacing: 0.1em; opacity: 0.7;
      border-top: 1px solid rgba(255, 255, 255, 0.2); padding-top: 1rem; }
  ${mq.md} {
    & .la-site-footer-inner { grid-template-columns: 1fr 1fr; padding: 3.5rem 1.5rem 2.5rem; }
    & .la-site-footer-copy { grid-column: 1 / -1; }
  }
`
)

const FOOTER_LINKS = [
  {
    title: "LEARN",
    links: NAV_ITEMS,
  },
  {
    title: "ABOUT",
    links: [
      { href: "/introduction/", label: "はじめに" },
      { href: "/abilities/", label: "6つの能力" },
      { href: "/progress/", label: "学習記録" },
      { href: "/search/", label: "サイト内検索" },
      { href: "/resources/", label: "参考文献" },
      { href: "/about/", label: "このサイトについて" },
    ],
  },
]

export const SiteFooter: FC = () => (
  <footer className={footer.className}>
    <footer.Style />
    <div className={footer.part("inner")}>
      <div className={footer.part("brand")}>
        <strong>{site.name}</strong>
        <small>AKIHABARA LIBERAL ARTS</small>
        <p>{site.description}</p>
      </div>
      <div className={footer.part("cols")}>
        {FOOTER_LINKS.map((col) => (
          <div key={col.title}>
            <h2>{col.title}</h2>
            <ul>
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className={footer.part("copy")}>&copy; {site.name}</p>
    </div>
  </footer>
)

const container = css(
  "container",
  `
  & { width: 100%; max-width: var(--width-page); margin: 0 auto; padding: 1.25rem 1rem 4rem; }
  ${mq.md} { & { padding: 1.75rem 1.5rem 6rem; } }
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
  & { margin-bottom: 2.5rem; display: grid; gap: 0.9rem; }
  & .la-page-header-kicker { display: flex; align-items: center; gap: 0.75rem; font-size: 0.8rem; font-weight: 700;
      color: var(--color-accent); letter-spacing: 0.12em; }
  & .la-page-header-kicker::before { content: ""; width: 2.5rem; height: 2px; background: var(--gradient-line); flex: none; }
  & h1 { font-family: var(--font-serif); font-weight: 600; font-size: 1.65rem; line-height: 1.55; letter-spacing: 0.06em; color: var(--color-ink); }
  & .la-page-header-lead { color: var(--color-muted); max-width: var(--width-prose); line-height: 1.9; }
  ${mq.md} { & h1 { font-size: 2.2rem; } }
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
