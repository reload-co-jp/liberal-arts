import Link from "next/link"
import { notFound } from "next/navigation"
import {
  ArticleLayout,
  TableOfContents,
} from "@/components/content/article-layout"
import { MetaBadges } from "@/components/content/badges"
import { EntryList } from "@/components/content/entry-list"
import { JsonLd } from "@/components/content/json-ld"
import { ResourceList } from "@/components/content/resource-list"
import { Box, Section } from "@/components/content/section"
import { UpdateInfo } from "@/components/content/updated"
import { Breadcrumbs } from "@/components/layout/breadcrumbs"
import { Container, PageHeader } from "@/components/layout/site"
import { extractHeadings } from "@/components/mdx/heading"
import { Mdx } from "@/components/mdx/mdx"
import type { Entry } from "@/lib/content/loader"
import {
  getAll,
  getBySlug,
  getIncoming,
  getOutgoing,
  getRelated,
  getTaxonomy,
  getTermsUsed,
  hrefOf,
  resolveMany,
} from "@/lib/content/repository"
import { pageMetadata } from "@/lib/seo"
import { absoluteUrl, site } from "@/lib/site"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () =>
  getAll("lecture").map((e) => ({ slug: e.data.slug }))

export const generateMetadata = async ({ params }: Props) => {
  const e = getBySlug("lecture", (await params).slug)
  if (!e) return {}
  return pageMetadata({
    title: e.data.title,
    description: e.data.description,
    path: hrefOf(e),
    type: "article",
    publishedTime: e.data.createdAt,
    modifiedTime: e.data.updatedAt,
  })
}

const LecturePage = async ({ params }: Props) => {
  const entry = getBySlug("lecture", (await params).slug)
  if (!entry) notFound()
  const d = entry.data
  const source = entry.mdx[".mdx"]
  const disciplines = resolveMany("discipline", d.disciplines)
  const prerequisites = resolveMany("lecture", d.prerequisites)
  const exercises = [
    ...resolveMany("exercise", d.exercises),
    ...(getIncoming(d.id, {
      type: "exercise",
      fields: ["related"],
    }) as Entry<"exercise">[]),
  ].filter((e, i, all) => all.findIndex((x) => x.data.id === e.data.id) === i)
  const terms = getTermsUsed(entry)
  const next = getIncoming(d.id, { type: "lecture", fields: ["prerequisites"] })
  const related = getRelated(d.id)
  const containers = [
    ...getIncoming(d.id, { type: "course" }),
    ...getIncoming(d.id, { type: "topic" }),
  ]
  const resources = (
    getOutgoing(d.id, { type: "resource" }) as Entry<"resource">[]
  ).map((r) => r.data)
  const abilities = getTaxonomy().abilities

  return (
    <Container>
      <Breadcrumbs
        items={[
          { href: "/lectures/", label: "講義" },
          ...(disciplines[0]
            ? [
                {
                  href: hrefOf(disciplines[0]),
                  label: disciplines[0].data.title,
                },
              ]
            : []),
          { href: hrefOf(entry), label: d.title },
        ]}
      />
      <PageHeader kicker="講義" title={d.title} lead={d.description}>
        <MetaBadges
          level={d.level}
          abilities={d.abilities}
          disciplines={d.disciplines}
        />
      </PageHeader>

      <ArticleLayout
        aside={
          <>
            <Box title="目次" as="h2">
              <TableOfContents headings={extractHeadings(source)} />
            </Box>
            {exercises.length > 0 && (
              <Box title="この講義の演習" as="h2">
                <ul>
                  {exercises.map((e) => (
                    <li key={e.data.id}>
                      <Link href={hrefOf(e)}>{e.data.title}</Link>
                    </li>
                  ))}
                </ul>
              </Box>
            )}
          </>
        }
      >
        <div
          style={{
            display: "grid",
            gap: "1rem",
            maxWidth: "var(--width-prose)",
            marginBottom: "2rem",
          }}
        >
          <Box title="学習目的" as="h2">
            <ul>
              {d.objectives.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </Box>
          <Box title="到達目標（この講義を終えると…）" as="h2">
            <ul>
              {d.outcomes.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </Box>
          {prerequisites.length > 0 && (
            <Box title="先に学んでおくとよい講義" as="h2">
              <ul>
                {prerequisites.map((p) => (
                  <li key={p.data.id}>
                    <Link href={hrefOf(p)}>{p.data.title}</Link>
                  </li>
                ))}
              </ul>
            </Box>
          )}
        </div>

        <Mdx source={source} />

        {exercises.length > 0 && (
          <Section
            title="演習で確かめる"
            lead="講義の内容を使って考える演習。評価対象の能力ごとに学習記録へ反映される。"
          >
            <EntryList
              items={exercises.map((e) => ({
                entry: e,
                label: `対象能力：${e.data.abilities
                  .map((a) => abilities.find((x) => x.id === a)?.short ?? a)
                  .join("・")}`,
              }))}
            />
          </Section>
        )}

        {terms.length > 0 && (
          <Section title="この講義の用語">
            <EntryList items={terms} grid />
          </Section>
        )}

        {(next.length > 0 || related.length > 0) && (
          <Section title="次に学ぶ">
            <EntryList
              showType
              items={[
                ...next.map((e) => ({
                  entry: e,
                  note: "この講義を前提とする講義",
                })),
                ...related
                  .filter(
                    (r) => !next.some((n) => n.data.id === r.entry.data.id)
                  )
                  .map((r) => ({ entry: r.entry, note: r.note })),
              ]}
            />
          </Section>
        )}

        {containers.length > 0 && (
          <Section title="この講義を含むコース・横断テーマ">
            <EntryList items={containers} showType />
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
      </ArticleLayout>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": ["Article", "LearningResource"],
          headline: d.title,
          name: d.title,
          description: d.description,
          url: absoluteUrl(hrefOf(entry)),
          inLanguage: "ja",
          datePublished: d.createdAt,
          dateModified: d.updatedAt,
          learningResourceType: "lecture",
          educationalLevel: getTaxonomy().levels.find((l) => l.id === d.level)
            ?.name,
          teaches: d.outcomes,
          about: disciplines.map((x) => ({
            "@type": "Thing",
            name: x.data.title,
          })),
          competencyRequired: prerequisites.map((p) => p.data.title),
          citation: resources.map(
            (r) => `${r.authors.join(", ")} (${r.year}). ${r.title}`
          ),
          isPartOf: { "@type": "WebSite", name: site.name, url: site.url },
          publisher: { "@type": "Organization", name: site.name },
        }}
      />
    </Container>
  )
}
export default LecturePage
