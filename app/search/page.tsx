import { Breadcrumbs } from "@/components/layout/breadcrumbs"
import { Container, PageHeader } from "@/components/layout/site"
import { SearchBox, type SearchItem } from "@/components/search/search-box"
import type { Entry } from "@/lib/content/loader"
import { getAll, hrefOf } from "@/lib/content/repository"
import { CONTENT_LABELS, type ContentType } from "@/lib/content/schema"
import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  title: "サイト内検索",
  description:
    "講義・辞典・演習・コース・横断テーマ・学問分野をキーワードで検索する。",
  path: "/search/",
})

const TYPES: ContentType[] = [
  "dictionary",
  "lecture",
  "topic",
  "course",
  "exercise",
  "discipline",
]

const toItem = (e: Entry): SearchItem => {
  const d = e.data as Entry<"dictionary">["data"]
  return {
    id: e.data.id,
    type: CONTENT_LABELS[e.type],
    title: e.data.title,
    summary:
      e.type === "dictionary"
        ? d.definition
        : (e.data as { description: string }).description,
    href: hrefOf(e),
    keywords: [d.reading, d.english].filter(Boolean).join(" "),
  }
}

const SearchPage = () => {
  const items = TYPES.flatMap((t) => getAll(t).map(toItem))
  return (
    <Container>
      <Breadcrumbs items={[{ href: "/search/", label: "検索" }]} />
      <PageHeader title="サイト内検索" />
      <SearchBox items={items} />
    </Container>
  )
}
export default SearchPage
