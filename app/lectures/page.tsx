import { EntryList } from "@/components/content/entry-list"
import { Section } from "@/components/content/section"
import { Breadcrumbs } from "@/components/layout/breadcrumbs"
import { Container, PageHeader } from "@/components/layout/site"
import { getAll, getTaxonomy, getTyped } from "@/lib/content/repository"
import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  title: "講義一覧",
  description:
    "学習レベル別の講義一覧。入門から発展まで、学習目的と到達目標を明示した講義で体系的に学ぶ。",
  path: "/lectures/",
})

const LecturesPage = () => {
  const lectures = getAll("lecture")
  return (
    <Container>
      <Breadcrumbs items={[{ href: "/lectures/", label: "講義" }]} />
      <PageHeader
        title="講義"
        lead="学習レベル順に並べている。各講義には前提となる講義と、次に進む講義を示している。"
      />
      {getTaxonomy().levels.map((lv) => {
        const list = lectures.filter((l) => l.data.level === lv.id)
        return list.length === 0 ? null : (
          <Section
            key={lv.id}
            title={`Lv.${lv.id} ${lv.name}`}
            lead={lv.description}
          >
            <EntryList
              items={list.map((l) => ({
                entry: l,
                label: l.data.disciplines
                  .map((id) => getTyped("discipline", id)?.data.title)
                  .join("・"),
              }))}
            />
          </Section>
        )
      })}
    </Container>
  )
}
export default LecturesPage
