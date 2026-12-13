import { EntryList } from "@/components/content/entry-list"
import { Breadcrumbs } from "@/components/layout/breadcrumbs"
import { Container, PageHeader } from "@/components/layout/site"
import { getAll, getTyped } from "@/lib/content/repository"
import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  title: "横断テーマ",
  description:
    "一つの問いを複数の学問分野から考える横断テーマ。分野をまたいで講義・辞典・演習をつなぐ。",
  path: "/topics/",
})

const TopicsPage = () => (
  <Container>
    <Breadcrumbs items={[{ href: "/topics/", label: "横断テーマ" }]} />
    <PageHeader
      title="横断テーマ"
      lead="一つの問いを、複数の学問分野の視点から考える。"
    />
    <EntryList
      items={getAll("topic").map((t) => ({
        entry: t,
        label: t.data.disciplines
          .map((id) => getTyped("discipline", id)?.data.title)
          .join("・"),
      }))}
      empty="準備中。"
    />
  </Container>
)
export default TopicsPage
