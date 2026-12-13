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
  getTermsUsed,
  hrefOf,
  resolveMany,
} from "@/lib/content/repository"
import { pageMetadata } from "@/lib/seo"
import { absoluteUrl } from "@/lib/site"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () =>
  getAll("topic").map((e) => ({ slug: e.data.slug }))

export const generateMetadata = async ({ params }: Props) => {
  const e = getBySlug("topic", (await params).slug)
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

const TopicPage = async ({ params }: Props) => {
  const entry = getBySlug("topic", (await params).slug)
  if (!entry) notFound()
  const d = entry.data
  const source = entry.mdx[".mdx"]
  const lectures = resolveMany("lecture", d.lectures)
  const terms = getTermsUsed(entry)
  const exercises = resolveMany("exercise", d.exercises)
  const courses = getIncoming(d.id, { type: "course" })
  const related = getRelated(d.id)
  const resources = (
    getOutgoing(d.id, { type: "resource" }) as Entry<"resource">[]
  ).map((r) => r.data)

  return (
    <Container>
      <Breadcrumbs
        items={[
          { href: "/topics/", label: "横断テーマ" },
          { href: hrefOf(entry), label: d.title },
        ]}
      />
      <PageHeader kicker="横断テーマ" title={d.title} lead={d.description}>
        <MetaBadges
          level={d.level}
          abilities={d.abilities}
          disciplines={d.disciplines}
        />
      </PageHeader>

      <ArticleLayout
        aside={
          <Box title="目次" as="h2">
            <TableOfContents headings={extractHeadings(source)} />
          </Box>
        }
      >
        <div style={{ maxWidth: "var(--width-prose)", marginBottom: "2rem" }}>
          <Box title="このテーマを貫く問い" as="h2">
            <ol>
              {d.questions.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ol>
          </Box>
        </div>
        <Mdx source={source} />

        <Section title="講義">
          <EntryList items={lectures} />
        </Section>
        {exercises.length > 0 && (
          <Section title="演習">
            <EntryList items={exercises} />
          </Section>
        )}
        {terms.length > 0 && (
          <Section title="用語">
            <EntryList items={terms} grid />
          </Section>
        )}
        {(courses.length > 0 || related.length > 0) && (
          <Section title="関連">
            <EntryList
              showType
              items={[
                ...courses,
                ...related
                  .filter(
                    (r) => !courses.some((c) => c.data.id === r.entry.data.id)
                  )
                  .map((r) => ({ entry: r.entry, note: r.note })),
              ]}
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
      </ArticleLayout>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: d.title,
          description: d.description,
          url: absoluteUrl(hrefOf(entry)),
          inLanguage: "ja",
          datePublished: d.createdAt,
          dateModified: d.updatedAt,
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
export default TopicPage
