import { notFound } from "next/navigation"
import { EntryList } from "@/components/content/entry-list"
import { Section } from "@/components/content/section"
import { Breadcrumbs } from "@/components/layout/breadcrumbs"
import { Container, PageHeader } from "@/components/layout/site"
import { getAll, getTaxonomy } from "@/lib/content/repository"
import { pageMetadata } from "@/lib/seo"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () =>
  getTaxonomy().abilities.map((a) => ({ slug: a.id }))

export const generateMetadata = async ({ params }: Props) => {
  const { slug } = await params
  const found = getTaxonomy().abilities.find((x) => x.id === slug)
  if (!found) return {}
  return pageMetadata({
    title: `${found.name}を鍛える`,
    description: `${found.name}（${found.description}）を対象とする演習・講義の一覧。`,
    path: `/abilities/${found.id}/`,
  })
}

const AbilityPage = async ({ params }: Props) => {
  const { slug } = await params
  const ability = getTaxonomy().abilities.find((x) => x.id === slug)
  if (!ability) notFound()
  const has = (e: { data: { abilities: string[] } }) =>
    e.data.abilities.includes(ability.id)
  const exercises = getAll("exercise")
    .filter(has)
    .sort((a, b) => a.data.level - b.data.level)
  const lectures = getAll("lecture")
    .filter(has)
    .sort((a, b) => a.data.level - b.data.level)
  const others = [
    ...getAll("course").filter(has),
    ...getAll("topic").filter(has),
  ]

  return (
    <Container>
      <Breadcrumbs
        items={[
          { href: "/abilities/", label: "6つの能力" },
          { href: `/abilities/${ability.id}/`, label: ability.name },
        ]}
      />
      <PageHeader
        kicker="能力"
        title={ability.name}
        lead={ability.description}
      />
      <Section
        title="この能力を評価する演習"
        lead="演習の結果は、この能力の評価として学習記録に集計される。"
      >
        <EntryList items={exercises} empty="準備中。" />
      </Section>
      <Section title="この能力を育てる講義">
        <EntryList items={lectures} empty="準備中。" />
      </Section>
      {others.length > 0 && (
        <Section title="コース・横断テーマ">
          <EntryList items={others} showType />
        </Section>
      )}
    </Container>
  )
}
export default AbilityPage
