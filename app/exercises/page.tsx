import { EntryList } from "@/components/content/entry-list"
import { Section } from "@/components/content/section"
import { Breadcrumbs } from "@/components/layout/breadcrumbs"
import { Container, PageHeader } from "@/components/layout/site"
import { FORMAT_LABELS } from "@/lib/content/labels"
import { getAll, getTaxonomy } from "@/lib/content/repository"
import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  title: "演習",
  description:
    "類推・抽象化・背景認識・モデル化・説明・批判的思考の6つの能力を鍛える演習。選択・正誤・穴埋め・記述・論述・モデル化の形式で出題。",
  path: "/exercises/",
})

const ExercisesPage = () => {
  const exercises = getAll("exercise").sort(
    (a, b) => a.data.level - b.data.level
  )
  const abilities = getTaxonomy().abilities
  return (
    <Container>
      <Breadcrumbs items={[{ href: "/exercises/", label: "演習" }]} />
      <PageHeader
        title="演習"
        lead="評価対象の能力ごとに分類している。一つの演習が複数の能力を評価対象とする場合は、それぞれに表示される。"
      />
      {abilities.map((a) => {
        const list = exercises.filter((e) => e.data.abilities.includes(a.id))
        return (
          <Section key={a.id} title={a.name} lead={a.description}>
            <EntryList
              items={list.map((e) => ({
                entry: e,
                label: `${FORMAT_LABELS[e.data.task.format]}・${e.data.measures === "knowledge" ? "知識理解" : "応用"}`,
              }))}
              empty="準備中。"
            />
          </Section>
        )
      })}
    </Container>
  )
}
export default ExercisesPage
