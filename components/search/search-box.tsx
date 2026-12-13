"use client"

import Link from "next/link"
import { useEffect, useMemo, useState, type FC } from "react"
import { css } from "@/lib/style/css"

export type SearchItem = {
  id: string
  type: string
  title: string
  summary: string
  href: string
  keywords: string
}

const normalize = (s: string) =>
  s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))

const s = css(
  "search",
  `
  & { display: grid; gap: 1rem; max-width: var(--width-prose); }
  & input { width: 100%; font-size: 1.05rem; padding: 0.7rem 0.9rem; border: 1px solid var(--color-subtle); border-radius: var(--radius); background: #fff; }
  & ul { list-style: none; padding: 0; display: grid; gap: 0.75rem; }
  & li { border-bottom: 1px solid var(--color-border); padding-bottom: 0.75rem; }
  & .la-search-type { font-size: 0.75rem; color: var(--color-muted); margin-right: 0.5rem; }
  & .la-search-summary { font-size: 0.875rem; color: var(--color-muted); }
  & mark { background: #f6e7b0; color: inherit; }
`
)

/** ビルド時に生成した索引を使うクライアント側検索（サーバー不要） */
export const SearchBox: FC<{ items: SearchItem[] }> = ({ items }) => {
  const [query, setQuery] = useState("")
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q")
    // URL の ?q= を初期値として反映する（静的書き出しのためクライアントで読む）
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (q) setQuery(q)
  }, [])
  const index = useMemo(
    () =>
      items.map((i) => ({
        item: i,
        text: normalize(`${i.title} ${i.keywords} ${i.summary}`),
        title: normalize(`${i.title} ${i.keywords}`),
      })),
    [items]
  )
  const terms = normalize(query)
    .split(/[\s\u3000]+/)
    .filter(Boolean)
  const results =
    terms.length === 0
      ? []
      : index
          .filter((x) => terms.every((t) => x.text.includes(t)))
          .sort(
            (a, b) =>
              Number(terms.some((t) => b.title.includes(t))) -
              Number(terms.some((t) => a.title.includes(t)))
          )
          .map((x) => x.item)

  return (
    <div className={s.className} role="search">
      <s.Style />
      <label>
        <span className="la-visually-hidden">検索語</span>
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            const url = new URL(window.location.href)
            if (e.target.value) url.searchParams.set("q", e.target.value)
            else url.searchParams.delete("q")
            window.history.replaceState(null, "", url)
          }}
          placeholder="例：帰納、標本、妥当性"
        />
      </label>
      <p
        aria-live="polite"
        style={{ fontSize: "0.85rem", color: "var(--color-muted)" }}
      >
        {terms.length === 0
          ? `${items.length}件のコンテンツから検索`
          : `${results.length}件`}
      </p>
      <ul>
        {results.map((r) => (
          <li key={r.id}>
            <span className={s.part("type")}>{r.type}</span>
            <Link href={r.href}>{r.title}</Link>
            <p className={s.part("summary")}>{r.summary}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
