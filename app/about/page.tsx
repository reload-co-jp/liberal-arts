import Link from "next/link"
import { Section } from "@/components/content/section"
import { Breadcrumbs } from "@/components/layout/breadcrumbs"
import { Container, PageHeader } from "@/components/layout/site"
import { CLAIM_KINDS } from "@/lib/content/mdx-rules"
import { getTaxonomy } from "@/lib/content/repository"
import { pageMetadata } from "@/lib/seo"
import { site } from "@/lib/site"

export const metadata = pageMetadata({
  title: "このサイトについて",
  description: `${site.name}の目的、学習レベル、コンテンツの種類、出典と記述の方針について。`,
  path: "/about/",
})

const AboutPage = () => (
  <Container>
    <Breadcrumbs items={[{ href: "/about/", label: "このサイトについて" }]} />
    <PageHeader title="このサイトについて" lead={site.description} />
    <div style={{ maxWidth: "var(--width-prose)" }}>
      <Section title="学習レベル">
        <ol style={{ paddingLeft: "1.25rem" }}>
          {getTaxonomy().levels.map((l) => (
            <li key={l.id}>
              <strong>{l.name}</strong>：{l.description}
            </li>
          ))}
        </ol>
      </Section>
      <Section title="コンテンツの種類">
        <ul style={{ paddingLeft: "1.25rem" }}>
          <li>
            <Link href="/disciplines/">学問分野</Link>
            ：学問を階層的に整理した入口
          </li>
          <li>
            <Link href="/lectures/">講義</Link>
            ：学習目的と到達目標を明示した体系的な解説
          </li>
          <li>
            <Link href="/dictionary/">辞典</Link>：用語・概念の定義と詳細解説
          </li>
          <li>
            <Link href="/exercises/">演習</Link>：6つの能力を評価対象とする問題
          </li>
          <li>
            <Link href="/courses/">コース</Link>
            ：複数のコンテンツを順に並べた学習経路
          </li>
          <li>
            <Link href="/topics/">横断テーマ</Link>：複数分野にまたがる問い
          </li>
          <li>
            <Link href="/resources/">参考文献</Link>：出典の一覧
          </li>
        </ul>
      </Section>
      <Section title="記述の方針">
        <ul style={{ paddingLeft: "1.25rem" }}>
          <li>
            本文では、主張の種類を
            {Object.values(CLAIM_KINDS)
              .map((k) => `「${k}」`)
              .join("")}
            のラベルで区別している。
          </li>
          <li>
            主要な主張には出典を付け、可能な限り一次資料や学術的な資料を優先する。
          </li>
          <li>
            複数の学説がある場合は対立する見解も扱い、特定の立場を唯一の正解として提示しない。
          </li>
          <li>
            初学者向けの説明と、専門的な補足（折りたたみ表示）を区別している。
          </li>
          <li>各ページに公開日・最終更新日・編集履歴を表示している。</li>
        </ul>
      </Section>
      <Section title="学習記録について">
        <p>
          演習の結果は、お使いのブラウザ（localStorage）にのみ保存され、サーバーには送信されない。
          <Link href="/progress/">学習記録</Link>から確認・削除できる。
        </p>
      </Section>
    </div>
  </Container>
)
export default AboutPage
