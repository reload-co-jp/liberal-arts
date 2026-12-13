import Link from "next/link"
import type { FC } from "react"
import { absoluteUrl } from "@/lib/site"
import { css } from "@/lib/style/css"
import { JsonLd } from "@/components/content/json-ld"

export type Crumb = { href: string; label: string }

const s = css(
  "breadcrumbs",
  `
  & { font-size: 0.8rem; color: var(--color-muted); margin-bottom: 1rem; }
  & ol { list-style: none; padding: 0; display: flex; flex-wrap: wrap; gap: 0.25rem; }
  & li:not(:last-child)::after { content: "›"; margin-left: 0.25rem; color: var(--color-subtle); }
  & a { color: var(--color-muted); }
`
)

/** パンくずリスト（構造化データ BreadcrumbList を併せて出力） */
export const Breadcrumbs: FC<{ items: Crumb[] }> = ({ items }) => {
  const all = [{ href: "/", label: "ホーム" }, ...items]
  return (
    <nav aria-label="パンくずリスト" className={s.className}>
      <s.Style />
      <ol>
        {all.map((c, i) => (
          <li key={c.href}>
            {i === all.length - 1 ? (
              <span aria-current="page">{c.label}</span>
            ) : (
              <Link href={c.href}>{c.label}</Link>
            )}
          </li>
        ))}
      </ol>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: all.map((c, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: c.label,
            item: absoluteUrl(c.href),
          })),
        }}
      />
    </nav>
  )
}
