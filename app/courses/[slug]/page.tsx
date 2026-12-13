import { notFound } from "next/navigation"
import { MetaBadges } from "@/components/content/badges"
import { EntryList } from "@/components/content/entry-list"
import { JsonLd } from "@/components/content/json-ld"
import { Box, Section } from "@/components/content/section"
import { UpdateInfo } from "@/components/content/updated"
import { Breadcrumbs } from "@/components/layout/breadcrumbs"
import { Container, PageHeader } from "@/components/layout/site"
import {
  getAll,
  getById,
  getBySlug,
  getRelated,
  hrefOf,
} from "@/lib/content/repository"
import { pageMetadata } from "@/lib/seo"
import { absoluteUrl } from "@/lib/site"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () =>
  getAll("course").map((e) => ({ slug: e.data.slug }))

export const generateMetadata = async ({ params }: Props) => {
  const e = getBySlug("course", (await params).slug)
  if (!e) return {}
  return pageMetadata({
    title: `コース：${e.data.title}`,
    description: e.data.description,
    path: hrefOf(e),
  })
}

const CoursePage = async ({ params }: Props) => {
  const entry = getBySlug("course", (await params).slug)
  if (!entry) notFound()
  const d = entry.data
  const related = getRelated(d.id)
  const offsets = d.sections.map((_, i) =>
    d.sections.slice(0, i).reduce((a, s) => a + s.items.length, 0)
  )
  const total = d.sections.reduce((a, s) => a + s.items.length, 0)

  return (
    <Container>
      <Breadcrumbs
        items={[
          { href: "/courses/", label: "コース" },
          { href: hrefOf(entry), label: d.title },
        ]}
      />
      <PageHeader kicker="コース" title={d.title} lead={d.description}>
        <MetaBadges level={d.level} abilities={d.abilities} />
      </PageHeader>

      <div
        style={{ display: "grid", gap: "1rem", maxWidth: "var(--width-prose)" }}
      >
        <Box title="対象" as="h2">
          <p>{d.audience}</p>
        </Box>
        <Box title="到達目標" as="h2">
          <ul>
            {d.outcomes.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
        </Box>
      </div>

      <Section title={`学習の順序（全${total}ステップ）`}>
        {d.sections.map((s, si) => (
          <div key={s.title} style={{ display: "grid", gap: "0.6rem" }}>
            <h3 style={{ fontSize: "1.05rem" }}>{s.title}</h3>
            {s.description && (
              <p style={{ color: "var(--color-muted)", fontSize: "0.9rem" }}>
                {s.description}
              </p>
            )}
            <EntryList
              showType
              items={s.items.map((i, ii) => ({
                entry: getById(i.ref)!,
                note: i.note,
                label: `STEP ${offsets[si] + ii + 1}`,
              }))}
            />
          </div>
        ))}
      </Section>

      {related.length > 0 && (
        <Section title="関連">
          <EntryList
            showType
            items={related.map((r) => ({ entry: r.entry, note: r.note }))}
          />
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
          "@type": "Course",
          name: d.title,
          description: d.description,
          url: absoluteUrl(hrefOf(entry)),
          inLanguage: "ja",
          teaches: d.outcomes,
          isAccessibleForFree: true,
          hasPart: d.sections.flatMap((s) =>
            s.items.map((i) => {
              const e = getById(i.ref)!
              return {
                "@type": "LearningResource",
                name: e.data.title,
                url: absoluteUrl(hrefOf(e)),
              }
            })
          ),
        }}
      />
    </Container>
  )
}
export default CoursePage
