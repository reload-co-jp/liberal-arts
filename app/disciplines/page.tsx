import { EntryList } from "@/components/content/entry-list"
import { Section } from "@/components/content/section"
import { Breadcrumbs } from "@/components/layout/breadcrumbs"
import { Container, PageHeader } from "@/components/layout/site"
import { getAll, getTaxonomy } from "@/lib/content/repository"
import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  title: "学問分野",
  description:
    "人文科学・社会科学・自然科学・数理科学・情報科学の各分野から学ぶ。分野ごとに講義・辞典・演習をまとめている。",
  path: "/disciplines/",
})

const DisciplinesPage = () => {
  const all = getAll("discipline")
  const areas = [...getTaxonomy().areas].sort((a, b) => a.order - b.order)
  const roots = all.filter((d) => !d.data.parent)
  const childrenOf = (id: string) =>
    all
      .filter((d) => d.data.parent === id)
      .sort((a, b) => a.data.order - b.data.order)

  return (
    <Container>
      <Breadcrumbs items={[{ href: "/disciplines/", label: "学問分野" }]} />
      <PageHeader
        title="学問分野"
        lead="分野は階層的に整理しているが、境界は固定的なものではない。分野をまたぐ学びは「横断テーマ」から。"
      />
      {areas.map((area) => {
        const list = roots
          .filter((d) => d.data.area === area.id)
          .sort((a, b) => a.data.order - b.data.order)
        if (list.length === 0) return null
        return (
          <Section key={area.id} title={area.name}>
            <EntryList
              grid
              items={list.map((d) => {
                const children = childrenOf(d.data.id)
                return {
                  entry: d,
                  note:
                    children.length > 0
                      ? `下位分野：${children.map((c) => c.data.title).join("、")}`
                      : undefined,
                }
              })}
            />
          </Section>
        )
      })}
    </Container>
  )
}
export default DisciplinesPage
