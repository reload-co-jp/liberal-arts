import { notFound } from "next/navigation"
import { MetaBadges } from "@/components/content/badges"
import { EntryList } from "@/components/content/entry-list"
import { JsonLd } from "@/components/content/json-ld"
import { ResourceList } from "@/components/content/resource-list"
import { Box, Section } from "@/components/content/section"
import { UpdateInfo } from "@/components/content/updated"
import { ExerciseRunner } from "@/components/exercise/exercise-runner"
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
  getTaxonomy,
  hrefOf,
} from "@/lib/content/repository"
import { FORMAT_LABELS } from "@/lib/content/labels"
import { pageMetadata } from "@/lib/seo"
import { absoluteUrl } from "@/lib/site"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () =>
  getAll("exercise").map((e) => ({ slug: e.data.slug }))

export const generateMetadata = async ({ params }: Props) => {
  const e = getBySlug("exercise", (await params).slug)
  if (!e) return {}
  return pageMetadata({
    title: `演習：${e.data.title}`,
    description: e.data.description,
    path: hrefOf(e),
  })
}

const ExercisePage = async ({ params }: Props) => {
  const entry = getBySlug("exercise", (await params).slug)
  if (!entry) notFound()
  const d = entry.data
  const taxonomy = getTaxonomy()
  const lectures = getIncoming(d.id, { type: "lecture" })
  const terms = getOutgoing(d.id, { type: "dictionary" })
  const related = getRelated(d.id)
  const resources = (
    getOutgoing(d.id, { type: "resource" }) as Entry<"resource">[]
  ).map((r) => r.data)
  const criteria = Object.fromEntries(
    taxonomy.criteria.map((c) => [
      c.id,
      { name: c.name, description: c.description },
    ])
  )
  const isOpen = ["short", "essay", "modeling"].includes(d.task.format)

  return (
    <Container>
      <Breadcrumbs
        items={[
          { href: "/exercises/", label: "演習" },
          { href: hrefOf(entry), label: d.title },
        ]}
      />
      <PageHeader
        kicker={`演習 ・ ${FORMAT_LABELS[d.task.format]}`}
        title={d.title}
      >
        <MetaBadges
          level={d.level}
          abilities={d.abilities}
          disciplines={d.disciplines}
          abilityLabel="評価対象"
        />
      </PageHeader>

      <div
        style={{
          display: "grid",
          gap: "1rem",
          maxWidth: "var(--width-prose)",
          marginBottom: "2rem",
        }}
      >
        <Box title="この問題のねらい" as="h2">
          <p>{d.purpose}</p>
          <p
            style={{
              fontSize: "0.85rem",
              color: "var(--color-muted)",
              marginTop: "0.5rem",
            }}
          >
            評価の種類：
            {d.measures === "knowledge"
              ? "知識・概念の理解"
              : "知識の応用・考察"}{" "}
            ／ 採点方式：
            {isOpen ? "評価基準にもとづく自己評価" : "自動採点"}
          </p>
        </Box>
        {d.premises.length > 0 && (
          <Box title="前提条件" as="h2">
            <ul>
              {d.premises.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </Box>
        )}
      </div>

      <Section title="問題">
        <Mdx source={entry.mdx[".mdx"]} />
        <ExerciseRunner
          exercise={{
            id: d.id,
            gradingVersion: d.gradingVersion,
            abilities: d.abilities,
            measures: d.measures,
            task: d.task,
          }}
          criteria={criteria}
          explanation={<Mdx source={entry.mdx[".explanation.mdx"]} />}
        />
      </Section>

      {lectures.length > 0 && (
        <Section title="この演習に関連する講義">
          <EntryList items={lectures} />
        </Section>
      )}
      {terms.length > 0 && (
        <Section title="用語">
          <EntryList items={terms} grid />
        </Section>
      )}
      {related.length > 0 && (
        <Section title="関連">
          <EntryList
            showType
            items={related.map((r) => ({ entry: r.entry, note: r.note }))}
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
          "@type": "LearningResource",
          name: d.title,
          description: d.description,
          url: absoluteUrl(hrefOf(entry)),
          inLanguage: "ja",
          learningResourceType: "exercise",
          educationalLevel: taxonomy.levels.find((l) => l.id === d.level)?.name,
          assesses: d.abilities.map(
            (a) => taxonomy.abilities.find((x) => x.id === a)?.name
          ),
          dateModified: d.updatedAt,
        }}
      />
    </Container>
  )
}
export default ExercisePage
