import type { FC } from "react"
import type { Resource } from "@/lib/content/schema"
import { css } from "@/lib/style/css"

const s = css(
  "resource-list",
  `
  & { padding-left: 1.25rem; display: grid; gap: 0.6rem; font-size: 0.9rem; }
  & .la-resource-list-meta { color: var(--color-muted); font-size: 0.8rem; }
  & .la-resource-list-kind { font-size: 0.72rem; border: 1px solid var(--color-border); border-radius: 4px; padding: 0 0.3rem; margin-right: 0.35rem; color: var(--color-muted); }
`
)

const KIND_LABEL: Record<Resource["kind"], string> = {
  book: "書籍",
  article: "論文",
  chapter: "章",
  web: "Web",
  primary: "一次資料",
  dataset: "データ",
}

/** 書誌情報の表記 */
export const formatCitation = (r: Resource): string => {
  const parts = [
    `${r.authors.join(", ")} (${r.year}).`,
    `${r.kind === "article" ? r.title : `『${r.title}』`}.`,
  ]
  if (r.journal) parts.push(`${r.journal}.`)
  if (r.publisher) parts.push(`${r.publisher}.`)
  if (r.doi) parts.push(`doi:${r.doi}`)
  return parts.join(" ")
}

export const ResourceItem: FC<{ resource: Resource }> = ({ resource: r }) => (
  <>
    <span className={s.part("kind")}>
      {r.source === "primary" ? "一次資料" : KIND_LABEL[r.kind]}
    </span>
    {r.url ? <a href={r.url}>{formatCitation(r)}</a> : formatCitation(r)}
    {r.doi && !r.url && (
      <>
        {" "}
        <a href={`https://doi.org/${r.doi}`}>DOI</a>
      </>
    )}
    {r.translations.map((t) => (
      <div key={t.title} className={s.part("meta")}>
        邦訳：『{t.title}』
        {t.translators.length > 0 && ` ${t.translators.join("・")}訳`}
        {t.publisher && `、${t.publisher}`}
        {t.year && `、${t.year}年`}
      </div>
    ))}
    {r.note && <div className={s.part("meta")}>{r.note}</div>}
  </>
)

export const ResourceList: FC<{ resources: Resource[] }> = ({ resources }) => (
  <ol className={s.className}>
    <s.Style />
    {resources.map((r) => (
      <li key={r.id} id={r.slug}>
        <ResourceItem resource={r} />
      </li>
    ))}
  </ol>
)
