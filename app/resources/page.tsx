import { ResourceList } from "@/components/content/resource-list"
import { Breadcrumbs } from "@/components/layout/breadcrumbs"
import { Container, PageHeader } from "@/components/layout/site"
import { getAll } from "@/lib/content/repository"
import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  title: "参考文献",
  description: "講義・辞典・演習で参照している参考文献と出典の一覧。",
  path: "/resources/",
})

const ResourcesPage = () => {
  const resources = getAll("resource")
    .map((r) => r.data)
    .sort((a, b) => a.authors[0].localeCompare(b.authors[0]) || a.year - b.year)
  return (
    <Container>
      <Breadcrumbs items={[{ href: "/resources/", label: "参考文献" }]} />
      <PageHeader
        title="参考文献・出典"
        lead="可能な限り一次資料と学術的な資料を優先している。"
      />
      <ResourceList resources={resources} />
    </Container>
  )
}
export default ResourcesPage
