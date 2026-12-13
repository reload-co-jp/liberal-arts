import { EntryList } from "@/components/content/entry-list"
import { Breadcrumbs } from "@/components/layout/breadcrumbs"
import { Container, PageHeader } from "@/components/layout/site"
import { getAll } from "@/lib/content/repository"
import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  title: "コース",
  description:
    "講義・辞典・演習を組み合わせた学習経路。何から学べばよいか迷ったら、コースに沿って進めよう。",
  path: "/courses/",
})

const CoursesPage = () => (
  <Container>
    <Breadcrumbs items={[{ href: "/courses/", label: "コース" }]} />
    <PageHeader
      title="コース"
      lead="既存の講義・辞典・演習を順番に並べた学習経路。"
    />
    <EntryList items={getAll("course")} empty="準備中。" />
  </Container>
)
export default CoursesPage
