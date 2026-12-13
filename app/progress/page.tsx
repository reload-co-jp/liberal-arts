import { Breadcrumbs } from "@/components/layout/breadcrumbs"
import { Container, PageHeader } from "@/components/layout/site"
import { ProgressView } from "@/components/progress/progress-view"
import { getAll, getTaxonomy, hrefOf } from "@/lib/content/repository"
import { pageMetadata } from "@/lib/seo"

export const metadata = {
  ...pageMetadata({
    title: "学習記録",
    description: "演習の結果を6つの能力別に集計した学習記録。",
    path: "/progress/",
  }),
  robots: { index: false },
}

const ProgressPage = () => {
  const taxonomy = getTaxonomy()
  const exercises = Object.fromEntries(
    getAll("exercise").map((e) => [
      e.data.id,
      {
        title: e.data.title,
        href: hrefOf(e),
        gradingVersion: e.data.gradingVersion,
      },
    ])
  )
  return (
    <Container>
      <Breadcrumbs items={[{ href: "/progress/", label: "学習記録" }]} />
      <PageHeader
        title="学習記録"
        lead="演習の結果を能力別に集計する。記録はこのブラウザの中だけに保存され、サーバーには送信されない。"
      />
      <ProgressView abilities={taxonomy.abilities} exercises={exercises} />
    </Container>
  )
}
export default ProgressPage
