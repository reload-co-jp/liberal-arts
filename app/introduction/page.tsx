import Link from "next/link"
import {
  ArticleLayout,
  TableOfContents,
} from "@/components/content/article-layout"
import { Box, Section } from "@/components/content/section"
import { Breadcrumbs } from "@/components/layout/breadcrumbs"
import { Container, PageHeader } from "@/components/layout/site"
import { getAll, getTaxonomy } from "@/lib/content/repository"
import { pageMetadata } from "@/lib/seo"
import { site } from "@/lib/site"
import { css } from "@/lib/style/css"
import { mq } from "@/lib/style/tokens"

export const metadata = pageMetadata({
  title: "はじめに",
  description: `${site.name}からのメッセージ、${site.name}の目的、そして本サイトが考える「教養」とは何かについて。`,
  path: "/introduction/",
})

const s = css(
  "introduction",
  `
  & { max-width: var(--width-prose); line-height: 1.95; }
  & p + p { margin-top: 0.9em; }
  & strong { color: var(--color-accent); }
  & .la-introduction-message { font-family: var(--font-serif); font-size: 1.02rem; line-height: 2.2;
      background: var(--color-surface); border-radius: var(--radius); box-shadow: var(--shadow-card);
      padding: 1.5rem 1.4rem; position: relative; overflow: hidden; }
  & .la-introduction-message::before { content: ""; position: absolute; inset: 0 auto 0 0; width: 4px; background: var(--gradient-line); }
  & .la-introduction-catch { font-size: 1.4rem; font-weight: 600; letter-spacing: 0.1em; line-height: 1.7; color: var(--color-ink); }
  & .la-introduction-catch em { font-style: normal; color: var(--color-accent); }
  & .la-introduction-grid { list-style: none; padding: 0; display: grid; gap: 0.75rem; }
  & .la-introduction-grid > li { margin: 0; background: var(--color-surface); border-radius: var(--radius); box-shadow: var(--shadow-card);
      padding: 1rem 1.1rem; position: relative; overflow: hidden; }
  & .la-introduction-grid > li::before { content: ""; position: absolute; inset: 0 0 auto; height: 3px; background: var(--gradient-line); }
  & .la-introduction-grid h3 { font-family: var(--font-serif); font-weight: 600; font-size: 1.05rem; letter-spacing: 0.05em; }
  & .la-introduction-grid p { font-size: 0.88rem; color: var(--color-muted); margin-top: 0.25rem; line-height: 1.8; }
  & .la-introduction-grid .la-introduction-meta { font-size: 0.78rem; color: var(--color-accent); font-weight: 700; margin-top: 0.4rem; }
  & .la-introduction-num { font-family: var(--font-en); font-weight: 900; font-size: 1.4rem; line-height: 1; margin-right: 0.5rem;
      background: var(--gradient-line); -webkit-background-clip: text; background-clip: text; color: transparent; }
  & .la-introduction-links { display: flex; flex-wrap: wrap; gap: 0.5rem 1.5rem; font-weight: 700; font-size: 0.9rem; }
  & .la-introduction-links a { text-decoration: none; }
  & .la-introduction-links a::after { content: " →"; }
  ${mq.md} {
    & .la-introduction-message { padding: 2rem 2.25rem; }
    & .la-introduction-catch { font-size: 1.7rem; }
    & .la-introduction-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
`
)

const SECTIONS = [
  { id: "message", text: "メッセージ" },
  { id: "about", text: `${site.name}について` },
  { id: "liberal-arts", text: "教養とはなにか" },
]

const IntroductionPage = () => {
  const taxonomy = getTaxonomy()
  const exercises = getAll("exercise")
  const firstCourse = getAll("course").sort(
    (a, b) => a.data.level - b.data.level
  )[0]

  return (
    <Container>
      <Breadcrumbs items={[{ href: "/introduction/", label: "はじめに" }]} />
      <PageHeader
        kicker="INTRODUCTION"
        title="はじめに"
        lead={site.description}
      />

      <ArticleLayout
        aside={
          <Box title="目次" as="h2">
            <TableOfContents
              headings={SECTIONS.map((x) => ({
                depth: 2,
                text: x.text,
                id: x.id,
              }))}
            />
          </Box>
        }
      >
        <div className={s.className}>
          <s.Style />

          <Section id="message" en="MESSAGE" title="メッセージ">
            <div className={s.part("message")}>
              <p className={s.part("catch")}>
                知識を、
                <br />
                <em>考える力</em>に。
              </p>
              <p>
                世の中には、まだだれも答えを知らない問いや、初めて出会う出来事があふれています。そうしたものに向き合うとき、頼りになるのは覚えた知識の量ではなく、知識を使って考える力です。
              </p>
              <p>
                ある分野で学んだ考え方を別の分野や現実の問題に当てはめ、筋道を立てて考え、他者に説明できること。
                {site.name}
                は、この力を「教養」と呼び、だれもが身につけられるように学びの場を開いています。
              </p>
              <p>
                入学試験も会員登録もありません。気になる言葉ひとつ、ふとした疑問ひとつからで構いません。学問の広がりを手がかりに、自分の頭で考える楽しさを味わってください。
              </p>
            </div>
          </Section>

          <Section id="about" en="ABOUT" title={`${site.name}について`}>
            <p>
              {site.name}
              は、人文科学・社会科学・自然科学・数理科学・情報科学にわたる幅広い学問分野の知識を体系的に学び、
              <strong>まだ知らない事象を理解し、分析し、説明する力</strong>
              を身につけるための、だれでも無料で利用できる教育サイトです。
            </p>
            <p>
              ここで目指すのは、知識を多く覚えることではありません。ある分野で学んだ考え方を別の分野や現実の問題に当てはめ、筋道を立てて考え、他者に説明できるようになること。そのために、講義で知識を学ぶだけでなく、知識を使う演習を重視しています。
            </p>
            <p className={s.part("links")}>
              {firstCourse && (
                <Link href={`/courses/${firstCourse.data.slug}/`}>
                  はじめてのコース
                </Link>
              )}
              <Link href="/disciplines/">学問分野から選ぶ</Link>
              <Link href="/about/">このサイトの使い方・方針</Link>
            </p>
          </Section>

          <Section id="liberal-arts" en="LIBERAL ARTS" title="教養とはなにか">
            <p>
              本サイトでは「教養」を、次の6つの能力の総体と考えます。それぞれを独立した評価軸として扱い、すべての演習で評価対象の能力を明示しています。
            </p>
            <ul className={s.part("grid")}>
              {taxonomy.abilities.map((a, i) => (
                <li key={a.id}>
                  <h3>
                    <span className={s.part("num")}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <Link href={`/abilities/${a.id}/`}>{a.name}</Link>
                  </h3>
                  <p>{a.description}</p>
                  <p className={s.part("meta")}>
                    評価する演習{" "}
                    {
                      exercises.filter((e) => e.data.abilities.includes(a.id))
                        .length
                    }
                    問
                  </p>
                </li>
              ))}
            </ul>
            <p className={s.part("links")}>
              <Link href="/abilities/">6つの能力と演習の一覧</Link>
            </p>
          </Section>
        </div>
      </ArticleLayout>
    </Container>
  )
}
export default IntroductionPage
