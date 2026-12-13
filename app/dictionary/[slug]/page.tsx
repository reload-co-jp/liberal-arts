import { notFound } from "next/navigation"
import { MetaBadges } from "@/components/content/badges"
import { EntryList } from "@/components/content/entry-list"
import { JsonLd } from "@/components/content/json-ld"
import { ResourceList } from "@/components/content/resource-list"
import { Section } from "@/components/content/section"
import { UpdateInfo } from "@/components/content/updated"
import { Breadcrumbs } from "@/components/layout/breadcrumbs"
import { Container, PageHeader } from "@/components/layout/site"
import { Mdx } from "@/components/mdx/mdx"
import type { Entry } from "@/lib/content/loader"
import {
  getAll,
  getBySlug,
  getIncoming,
  getOutgoing,
  getRelated,
  hrefOf,
  resolveMany,
} from "@/lib/content/repository"
import { pageMetadata } from "@/lib/seo"
import { absoluteUrl, site } from "@/lib/site"
import { css } from "@/lib/style/css"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () =>
  getAll("dictionary").map((e) => ({ slug: e.data.slug }))

export const generateMetadata = async ({ params }: Props) => {
  const e = getBySlug("dictionary", (await params).slug)
  if (!e) return {}
  return pageMetadata({
    title: `${e.data.title}（${e.data.english ?? e.data.reading}）とは`,
    description: e.data.description,
    path: hrefOf(e),
    type: "article",
    publishedTime: e.data.createdAt,
    modifiedTime: e.data.updatedAt,
  })
}

const def = css(
  "definition",
  `
  & { max-width: var(--width-prose); background: var(--color-surface); border: 1px solid var(--color-border);
      border-top: 4px solid var(--color-accent); border-radius: var(--radius); padding: 1rem 1.25rem; margin-bottom: 2rem; }
  & dt { font-size: 0.8rem; font-weight: 700; color: var(--color-accent); letter-spacing: 0.05em; }
  & dd { margin: 0.25rem 0 0; font-size: 1.05rem; line-height: 1.85; }
`
)

/** 概念どうしの関係（類似・対立・上位・下位）。逆方向の登録も自動で反映する */
const conceptRelations = (entry: Entry<"dictionary">) => {
  const id = entry.data.id
  const inc = (field: "similar" | "opposite" | "broader" | "narrower") =>
    getIncoming(id, {
      fields: [field],
      type: "dictionary",
    }) as Entry<"dictionary">[]
  const merge = (a: Entry<"dictionary">[], b: Entry<"dictionary">[]) =>
    [...a, ...b].filter(
      (e, i, all) => all.findIndex((x) => x.data.id === e.data.id) === i
    )
  return [
    {
      label: "類似概念",
      items: merge(
        resolveMany("dictionary", entry.data.similar),
        inc("similar")
      ),
    },
    {
      label: "対立概念",
      items: merge(
        resolveMany("dictionary", entry.data.opposite),
        inc("opposite")
      ),
    },
    // A の下位概念に B が登録されていれば、B の上位概念は A
    {
      label: "上位概念",
      items: merge(
        resolveMany("dictionary", entry.data.broader),
        inc("narrower")
      ),
    },
    {
      label: "下位概念",
      items: merge(
        resolveMany("dictionary", entry.data.narrower),
        inc("broader")
      ),
    },
  ].filter((g) => g.items.length > 0)
}

const DictionaryPage = async ({ params }: Props) => {
  const entry = getBySlug("dictionary", (await params).slug)
  if (!entry) notFound()
  const d = entry.data
  const relations = conceptRelations(entry)
  const lectures = getIncoming(d.id, { type: "lecture" })
  const exercises = getIncoming(d.id, { type: "exercise" })
  const topics = getIncoming(d.id, { type: "topic" })
  const usedBy = getIncoming(d.id, {
    type: "dictionary",
    fields: ["body", "related"],
  })
  const related = getRelated(d.id).filter(
    (r) =>
      !relations.some((g) => g.items.some((x) => x.data.id === r.entry.data.id))
  )
  const resources = (
    getOutgoing(d.id, { type: "resource" }) as Entry<"resource">[]
  ).map((r) => r.data)

  return (
    <Container>
      <Breadcrumbs
        items={[
          { href: "/dictionary/", label: "辞典" },
          { href: hrefOf(entry), label: d.title },
        ]}
      />
      <PageHeader
        kicker="辞典"
        title={d.title}
        lead={
          <>
            {d.reading}
            {d.english && <> ／ {d.english}</>}
          </>
        }
      >
        <MetaBadges level={d.level} disciplines={d.disciplines} />
      </PageHeader>

      <dl className={def.className}>
        <def.Style />
        <dt>定義</dt>
        <dd>{d.definition}</dd>
      </dl>

      <Mdx source={entry.mdx[".mdx"]} />

      {relations.length > 0 && (
        <Section title="関連する概念">
          {relations.map((g) => (
            <div key={g.label} style={{ display: "grid", gap: "0.5rem" }}>
              <h3 style={{ fontSize: "0.95rem" }}>{g.label}</h3>
              <EntryList items={g.items} grid />
            </div>
          ))}
        </Section>
      )}

      {lectures.length > 0 && (
        <Section title="この用語を扱う講義">
          <EntryList items={lectures} />
        </Section>
      )}
      {exercises.length > 0 && (
        <Section title="この用語を使う演習">
          <EntryList items={exercises} />
        </Section>
      )}
      {(topics.length > 0 || usedBy.length > 0 || related.length > 0) && (
        <Section title="関連項目">
          <EntryList
            showType
            items={[
              ...topics,
              ...usedBy,
              ...related.map((r) => ({ entry: r.entry, note: r.note })),
            ].filter(
              (x, i, all) =>
                all.findIndex(
                  (y) =>
                    ("entry" in y ? y.entry : y).data.id ===
                    ("entry" in x ? x.entry : x).data.id
                ) === i
            )}
          />
        </Section>
      )}
      {resources.length > 0 && (
        <Section title="参考文献・出典">
          <ResourceList resources={resources} />
        </Section>
      )}
      <UpdateInfo
        createdAt={d.createdAt}
        updatedAt={d.updatedAt}
        history={d.history}
      />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "DefinedTerm",
          name: d.title,
          alternateName: [d.reading, d.english].filter(Boolean),
          description: d.definition,
          url: absoluteUrl(hrefOf(entry)),
          inDefinedTermSet: {
            "@type": "DefinedTermSet",
            name: `${site.name} 辞典`,
            url: absoluteUrl("/dictionary/"),
          },
        }}
      />
    </Container>
  )
}
export default DictionaryPage
