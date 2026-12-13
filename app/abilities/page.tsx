import Link from "next/link"
import { Section } from "@/components/content/section"
import { Breadcrumbs } from "@/components/layout/breadcrumbs"
import { Container, PageHeader } from "@/components/layout/site"
import { getAll, getTaxonomy } from "@/lib/content/repository"
import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  title: "6つの能力",
  description:
    "秋葉原教養大学が「教養」と考える6つの能力：類推力・抽象化能力・背景認識力・モデル化能力・説明・比喩能力・批判的思考力。",
  path: "/abilities/",
})

const AbilitiesPage = () => {
  const exercises = getAll("exercise")
  return (
    <Container>
      <Breadcrumbs items={[{ href: "/abilities/", label: "6つの能力" }]} />
      <PageHeader
        title="6つの能力"
        lead="知識の量ではなく、知識を使って未知の事象を理解・分析・説明する力を「教養」と考え、次の6つを独立した評価軸として扱う。"
      />
      {getTaxonomy().abilities.map((a) => (
        <Section key={a.id} title={a.name}>
          <p>{a.description}</p>
          <p>
            <Link href={`/abilities/${a.id}/`}>
              この能力を評価する演習（
              {exercises.filter((e) => e.data.abilities.includes(a.id)).length}
              問）
            </Link>
          </p>
        </Section>
      ))}
      <Section title="評価の考え方">
        <ul style={{ paddingLeft: "1.25rem" }}>
          <li>
            能力ごとに独立して評価し、知識理解と応用能力、客観評価（自動採点）と自己評価を区別して集計する。
          </li>
          <li>
            評価に使った問題数と評価方法を明示し、問題数が少ない場合は参考値として扱う。
          </li>
          <li>一度の評価で能力を断定しない。</li>
          <li>
            評価基準を改訂しても、過去の評価結果は当時の基準のまま保存される。
          </li>
        </ul>
        <p>
          <Link href="/progress/">自分の学習記録を見る</Link>
        </p>
      </Section>
    </Container>
  )
}
export default AbilitiesPage
