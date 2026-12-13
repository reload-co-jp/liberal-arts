import Link from "next/link"
import { Container, PageHeader } from "@/components/layout/site"

const NotFound = () => (
  <Container>
    <PageHeader
      title="ページが見つかりません"
      lead="URLが変更されたか、ページが削除された可能性があります。"
    />
    <p>
      <Link href="/">ホームへ戻る</Link> ／{" "}
      <Link href="/search/">サイト内を検索する</Link>
    </p>
  </Container>
)
export default NotFound
