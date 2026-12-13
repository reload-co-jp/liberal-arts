import { notFound } from "next/navigation"
import { EntryList } from "@/components/content/entry-list"
import { JsonLd } from "@/components/content/json-ld"
import { Box, Section } from "@/components/content/section"
import { Breadcrumbs } from "@/components/layout/breadcrumbs"
import { Container, PageHeader } from "@/components/layout/site"
import type { Entry } from "@/lib/content/loader"
import {
  getAll,
  getBySlug,
  getDisciplineAncestors,
  getDisciplineTree,
  getRelated,
  getTaxonomy,
  hrefOf,
} from "@/lib/content/repository"
import { pageMetadata } from "@/lib/seo"
import { absoluteUrl } from "@/lib/site"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () =>
  getAll("discipline").map((e) => ({ slug: e.data.slug }))

export const generateMetadata = async ({ params }: Props) => {
  const e = getBySlug("discipline", (await params).slug)
  if (!e) return {}
  return pageMetadata({
    title: `${e.data.title}を学ぶ`,
    description: e.data.description,
    path: hrefOf(e),
  })
}

const byLevel = <T extends Entry<"lecture" | "exercise" | "dictionary">>(
  list: T[]
) =>
  [...list].sort(
    (a, b) => a.data.level - b.data.level || a.data.id.localeCompare(b.data.id)
  )

const DisciplinePage = async ({ params }: Props) => {
  const entry = getBySlug("discipline", (await params).slug)
  if (!entry) notFound()
  const d = entry.data
  const tree = new Set(getDisciplineTree(d.id))
  const inTree = (e: { data: { disciplines: string[] } }) =>
    e.data.disciplines.some((x) => tree.has(x))
  const ancestors = getDisciplineAncestors(d.id)
  const children = getAll("discipline")
    .filter((x) => x.data.parent === d.id)
    .sort((a, b) => a.data.order - b.data.order)
  const lectures = byLevel(getAll("lecture").filter(inTree))
  const terms = getAll("dictionary")
    .filter(inTree)
    .sort((a, b) => a.data.reading.localeCompare(b.data.reading, "ja"))
  const exercises = byLevel(getAll("exercise").filter(inTree))
  const topics = getAll("topic").filter(inTree)
  const touched = new Set(
    [...lectures, ...terms, ...exercises, ...topics].map((e) => e.data.id)
  )
  const courses = getAll("course").filter((c) =>
    c.data.sections.some((s) => s.items.some((i) => touched.has(i.ref)))
  )
  const related = getRelated(d.id)
  const area = getTaxonomy().areas.find((a) => a.id === d.area)
  const firstStep = lectures.find((l) => l.data.prerequisites.length === 0)
  const levels = getTaxonomy().levels

  return (
    <Container>
      <Breadcrumbs
        items={[
          { href: "/disciplines/", label: "学問分野" },
          ...ancestors.map((a) => ({ href: hrefOf(a), label: a.data.title })),
          { href: hrefOf(entry), label: d.title },
        ]}
      />
      <PageHeader
        kicker={area?.name ?? "学問分野"}
        title={d.title}
        lead={d.overview}
      />

      {firstStep && (
        <Box title="はじめての方へ" as="h2">
          <p style={{ marginBottom: "0.75rem" }}>
            まずはこの講義から始めよう。
          </p>
          <EntryList items={[firstStep]} />
        </Box>
      )}

      {children.length > 0 && (
        <Section title="下位分野">
          <EntryList items={children} grid />
        </Section>
      )}

      <Section
        title="講義"
        lead={
          lectures.length > 0
            ? "学習レベルの低い順に並べている。下位分野の講義も含む。"
            : undefined
        }
      >
        {levels.map((lv) => {
          const list = lectures.filter((l) => l.data.level === lv.id)
          return list.length === 0 ? null : (
            <div key={lv.id} style={{ display: "grid", gap: "0.5rem" }}>
              <h3 style={{ fontSize: "0.95rem" }}>
                Lv.{lv.id} {lv.name}{" "}
                <small style={{ fontWeight: 400, color: "var(--color-muted)" }}>
                  — {lv.description}
                </small>
              </h3>
              <EntryList items={list} />
            </div>
          )
        })}
        {lectures.length === 0 && <p>この分野の講義は準備中。</p>}
      </Section>

      {topics.length > 0 && (
        <Section title="この分野が関わる横断テーマ">
          <EntryList items={topics} />
        </Section>
      )}
      {courses.length > 0 && (
        <Section title="この分野を学べるコース">
          <EntryList items={courses} />
        </Section>
      )}
      <Section title="用語">
        <EntryList items={terms} grid empty="この分野の用語は準備中。" />
      </Section>
      <Section title="演習">
        <EntryList items={exercises} empty="この分野の演習は準備中。" />
      </Section>
      {related.length > 0 && (
        <Section title="関連する分野・コンテンツ">
          <EntryList
            showType
            items={related.map((r) => ({ entry: r.entry, note: r.note }))}
          />
        </Section>
      )}

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: d.title,
          description: d.description,
          url: absoluteUrl(hrefOf(entry)),
          hasPart: lectures.map((l) => ({
            "@type": "LearningResource",
            name: l.data.title,
            url: absoluteUrl(hrefOf(l)),
          })),
        }}
      />
    </Container>
  )
}
export default DisciplinePage
