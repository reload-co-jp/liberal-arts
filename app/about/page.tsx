import Link from "next/link"
import type { FC, ReactNode } from "react"
import {
  ArticleLayout,
  TableOfContents,
} from "@/components/content/article-layout"
import { Box, Section } from "@/components/content/section"
import { Breadcrumbs } from "@/components/layout/breadcrumbs"
import { Container, PageHeader } from "@/components/layout/site"
import { CLAIM_KINDS } from "@/lib/content/mdx-rules"
import { getAll, getTaxonomy } from "@/lib/content/repository"
import { CONTENT_LABELS, type ContentType } from "@/lib/content/schema"
import { pageMetadata } from "@/lib/seo"
import { site } from "@/lib/site"
import { css } from "@/lib/style/css"
import { mq } from "@/lib/style/tokens"

export const metadata = pageMetadata({
  title: "このサイトについて",
  description: `${site.name}の目的、「教養」の考え方、学習レベル、コンテンツの種類と使い方、演習と評価、記述と出典の方針、学習記録の扱いについて。`,
  path: "/about/",
})

const s = css(
  "about",
  `
  & { max-width: var(--width-prose); line-height: 1.95; }
  & p + p { margin-top: 0.9em; }
  & ul, & ol { padding-left: 1.4rem; }
  & li + li { margin-top: 0.4rem; }
  & strong { color: var(--color-accent); }
  & .la-about-grid { list-style: none; padding: 0; display: grid; gap: 0.75rem; }
  & .la-about-grid > li { margin: 0; background: var(--color-surface); border-radius: var(--radius); box-shadow: var(--shadow-card);
      padding: 1rem 1.1rem; position: relative; overflow: hidden; }
  & .la-about-grid > li::before { content: ""; position: absolute; inset: 0 0 auto; height: 3px; background: var(--gradient-line); }
  & .la-about-grid h3 { font-family: var(--font-serif); font-weight: 600; font-size: 1.05rem; letter-spacing: 0.05em; }
  & .la-about-grid p { font-size: 0.88rem; color: var(--color-muted); margin-top: 0.25rem; line-height: 1.8; }
  & .la-about-grid .la-about-meta { font-size: 0.78rem; color: var(--color-accent); font-weight: 700; margin-top: 0.4rem; }
  & .la-about-num { font-family: var(--font-en); font-weight: 900; font-size: 1.4rem; line-height: 1; margin-right: 0.5rem;
      background: var(--gradient-line); -webkit-background-clip: text; background-clip: text; color: transparent; }
  & .la-about-steps { list-style: none; padding: 0; counter-reset: step; display: grid; gap: 1rem; }
  & .la-about-steps > li { margin: 0; counter-increment: step; display: grid; grid-template-columns: 2.5rem 1fr; gap: 0.75rem; }
  & .la-about-steps > li::before { content: counter(step); display: grid; place-items: center; width: 2.25rem; height: 2.25rem;
      border-radius: 50%; background: var(--color-accent); color: #fff; font-family: var(--font-en); font-weight: 900; }
  & .la-about-steps h3 { font-size: 1rem; }
  & .la-about-steps p { font-size: 0.92rem; color: var(--color-muted); margin-top: 0.15rem; }
  & dl { display: grid; gap: 0.75rem; }
  & dl > div { background: var(--color-surface); border-radius: var(--radius); padding: 0.75rem 1rem; box-shadow: var(--shadow-card); }
  & dt { font-weight: 700; }
  & dd { margin: 0.2rem 0 0; font-size: 0.9rem; color: var(--color-muted); }
  & .la-about-claim { display: inline-block; font-size: 0.75rem; font-weight: 700; padding: 0 0.45rem; border-radius: 4px;
      border: 1px solid currentColor; margin-right: 0.5rem; }
  & .la-about-claim-fact { color: var(--color-ok); }
  & .la-about-claim-theory { color: var(--color-accent); }
  & .la-about-claim-hypothesis { color: var(--color-warn); }
  & .la-about-claim-interpretation { color: #b3246f; }
  ${mq.md} { & .la-about-grid.la-about-cols2 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
`
)

const SECTIONS = [
  { id: "purpose", text: "目的" },
  { id: "liberal-arts", text: "「教養」とは何か" },
  { id: "disciplines", text: "学問分野の捉え方" },
  { id: "levels", text: "学習レベル" },
  { id: "contents", text: "コンテンツの種類" },
  { id: "how-to", text: "学び方" },
  { id: "evaluation", text: "演習と評価" },
  { id: "editorial", text: "記述と出典の方針" },
  { id: "privacy", text: "学習記録とプライバシー" },
  { id: "operation", text: "運営と更新" },
]

const CONTENT_ROLES: { type: ContentType; href: string; role: string }[] = [
  {
    type: "discipline",
    href: "/disciplines/",
    role: "学問を階層的に整理した入口。分野ごとに講義・用語・演習をまとめている。",
  },
  {
    type: "lecture",
    href: "/lectures/",
    role: "学習目的と到達目標を明示し、概念・理論・具体例・背景を順に解説する。",
  },
  {
    type: "dictionary",
    href: "/dictionary/",
    role: "用語・概念の定義と詳細解説。成立の背景や、類似・対立・上位・下位の概念を整理する。",
  },
  {
    type: "exercise",
    href: "/exercises/",
    role: "知識を使って考える問題。評価対象の能力と評価基準を問題ごとに示す。",
  },
  {
    type: "course",
    href: "/courses/",
    role: "講義・辞典・演習を順番に並べた学習経路。何から学ぶか迷ったときの道しるべ。",
  },
  {
    type: "topic",
    href: "/topics/",
    role: "一つの問いを複数の学問分野から考える。分野をまたいでコンテンツをつなぐ。",
  },
  {
    type: "resource",
    href: "/resources/",
    role: "講義・辞典・演習で参照している文献と出典。",
  },
]

const EVALUATION_METHODS = [
  { name: "選択問題", target: "知識・概念の理解", scoring: "自動採点" },
  { name: "正誤問題・穴埋め問題", target: "基礎的な理解", scoring: "自動採点" },
  {
    name: "短文記述",
    target: "理解したことを説明する力",
    scoring: "評価基準による自己評価",
  },
  {
    name: "論述・考察",
    target: "類推・抽象化・批判的思考",
    scoring: "評価基準による自己評価",
  },
  {
    name: "モデル化課題",
    target: "前提・変数・制約を整理する力",
    scoring: "評価基準による自己評価",
  },
  { name: "自信度", target: "本人の理解度や自信", scoring: "自己申告" },
]

const H: FC<{ children: ReactNode }> = ({ children }) => <h3>{children}</h3>

const AboutPage = () => {
  const taxonomy = getTaxonomy()
  const disciplines = getAll("discipline")
  const lectures = getAll("lecture")
  const exercises = getAll("exercise")
  const areas = [...taxonomy.areas].sort((a, b) => a.order - b.order)
  const firstCourse = getAll("course").sort(
    (a, b) => a.data.level - b.data.level
  )[0]

  return (
    <Container>
      <Breadcrumbs items={[{ href: "/about/", label: "このサイトについて" }]} />
      <PageHeader
        kicker="ABOUT"
        title="このサイトについて"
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

          <Section id="purpose" en="PURPOSE" title="目的">
            <p>
              {site.name}
              は、人文科学・社会科学・自然科学・数理科学・情報科学にわたる幅広い学問分野の知識を体系的に学び、
              <strong>まだ知らない事象を理解し、分析し、説明する力</strong>
              を身につけるための、だれでも無料で利用できる教育サイトである。
            </p>
            <p>
              ここで目指すのは、知識を多く覚えることではない。ある分野で学んだ考え方を別の分野や現実の問題に当てはめ、筋道を立てて考え、他者に説明できるようになること。そのために、講義で知識を学ぶだけでなく、知識を使う演習を重視している。
            </p>
          </Section>

          <Section id="liberal-arts" en="LIBERAL ARTS" title="「教養」とは何か">
            <p>
              本サイトでは「教養」を、次の6つの能力の総体と考える。それぞれを独立した評価軸として扱い、すべての演習で評価対象の能力を明示している。
            </p>
            <ul className={`${s.part("grid")} ${s.part("cols2")}`}>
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
          </Section>

          <Section id="disciplines" en="DISCIPLINES" title="学問分野の捉え方">
            <p>
              学問分野は、領域 → 分野 →
              下位分野という階層で整理している。ただし、この区分は学ぶための目印であり、固定的な境界ではない。一つの講義や用語は複数の分野に属することができ、分野をまたぐ問いは
              <Link href="/topics/">横断テーマ</Link>として扱う。
            </p>
            <ul className={s.part("grid")}>
              {areas.map((area) => {
                const list = disciplines.filter(
                  (d) => d.data.area === area.id && !d.data.parent
                )
                return (
                  <li key={area.id}>
                    <h3>{area.name}</h3>
                    <p>
                      {list.length > 0
                        ? list.map((d, i) => (
                            <span key={d.data.id}>
                              {i > 0 && "・"}
                              <Link href={`/disciplines/${d.data.slug}/`}>
                                {d.data.title}
                              </Link>
                            </span>
                          ))
                        : "準備中"}
                    </p>
                  </li>
                )
              })}
            </ul>
          </Section>

          <Section id="levels" en="LEVELS" title="学習レベル">
            <p>
              講義・辞典・演習には5段階の学習レベルを付けている。数字が大きいほど、知識をより広く、より自分なりに使うことが求められる。
            </p>
            <ul className={s.part("grid")}>
              {taxonomy.levels.map((l) => (
                <li key={l.id}>
                  <h3>
                    <span className={s.part("num")}>{l.id}</span>
                    {l.name}
                  </h3>
                  <p>{l.description}</p>
                  <p className={s.part("meta")}>
                    講義 {lectures.filter((x) => x.data.level === l.id).length}
                    本 ／ 演習{" "}
                    {exercises.filter((x) => x.data.level === l.id).length}問
                  </p>
                </li>
              ))}
            </ul>
          </Section>

          <Section id="contents" en="CONTENTS" title="コンテンツの種類">
            <p>
              コンテンツは次の7種類からなり、互いに関連づけられている。講義の本文に出てくる専門用語は辞典へ、講義の内容は演習へとつながり、ある講義を前提とする講義や、その講義を含むコース・横断テーマもたどれるようにしている。
            </p>
            <ul className={`${s.part("grid")} ${s.part("cols2")}`}>
              {CONTENT_ROLES.map((c) => (
                <li key={c.type}>
                  <H>
                    <Link href={c.href}>{CONTENT_LABELS[c.type]}</Link>
                  </H>
                  <p>{c.role}</p>
                  <p className={s.part("meta")}>{getAll(c.type).length}件</p>
                </li>
              ))}
            </ul>
          </Section>

          <Section id="how-to" en="HOW TO LEARN" title="学び方">
            <p>学びの入口は一つではない。目的に合わせて選んでほしい。</p>
            <ol className={s.part("steps")}>
              <li>
                <div>
                  <h3>何から始めればよいかわからないとき</h3>
                  <p>
                    {firstCourse ? (
                      <>
                        <Link href={`/courses/${firstCourse.data.slug}/`}>
                          {firstCourse.data.title}
                        </Link>
                        などの
                      </>
                    ) : null}
                    <Link href="/courses/">コース</Link>
                    に沿って、順番に学ぶ。
                  </p>
                </div>
              </li>
              <li>
                <div>
                  <h3>興味のある分野があるとき</h3>
                  <p>
                    <Link href="/disciplines/">学問分野</Link>
                    のページから、レベルの低い講義に進む。各分野のページには「はじめての方へ」として最初の一歩を示している。
                  </p>
                </div>
              </li>
              <li>
                <div>
                  <h3>気になる言葉や問いがあるとき</h3>
                  <p>
                    <Link href="/dictionary/">辞典</Link>や
                    <Link href="/search/">検索</Link>
                    で用語を調べ、そこから関連する講義へ。分野をまたぐ問いには
                    <Link href="/topics/">横断テーマ</Link>から入る。
                  </p>
                </div>
              </li>
            </ol>
            <h3 style={{ fontSize: "1rem", marginTop: "0.5rem" }}>
              講義の読み方
            </h3>
            <ol>
              <li>
                冒頭の「学習目的」と「到達目標」で、何ができるようになるかを確認する。
              </li>
              <li>
                導入から順に読む。下線のある用語は辞典にリンクしており、カーソルを合わせると定義が表示される。
              </li>
              <li>
                本文の最後にある「理解度確認」で、自分の言葉で説明できるかを試す。
              </li>
              <li>「発展的な考察」で、講義の外へと問いを広げる。</li>
              <li>関連する演習に取り組み、知識を使えるかを確かめる。</li>
            </ol>
          </Section>

          <Section id="evaluation" en="EVALUATION" title="演習と評価">
            <p>
              演習は、知識を思い出せるかだけでなく、知識を応用し、考察できるかを問う。それぞれの演習には、問題の目的・前提条件・評価対象の能力を明示し、解答例だけでなく解答に至る考え方を解説している。
            </p>
            <h3 style={{ fontSize: "1rem" }}>評価の方法</h3>
            <dl>
              {EVALUATION_METHODS.map((m) => (
                <div key={m.name}>
                  <dt>{m.name}</dt>
                  <dd>
                    主に見るもの：{m.target} ／ {m.scoring}
                  </dd>
                </div>
              ))}
            </dl>
            <h3 style={{ fontSize: "1rem" }}>記述・考察問題の評価観点</h3>
            <p>
              記述・考察問題では、次の観点を問題ごとに組み合わせて評価基準を定める。一律の採点方式は用いない。また、記述問題には複数の妥当な解答がありうるため、解答例は正解の一つではなく、比較の材料として示している。
            </p>
            <ul className={`${s.part("grid")} ${s.part("cols2")}`}>
              {taxonomy.criteria.map((c) => (
                <li key={c.id}>
                  <h3>{c.name}</h3>
                  <p>{c.description}</p>
                </li>
              ))}
            </ul>
            <h3 style={{ fontSize: "1rem" }}>評価結果の扱い</h3>
            <ul>
              <li>
                能力ごとに独立して集計し、知識理解と応用、自動採点（客観評価）と自己評価を区別する。
              </li>
              <li>
                集計に使った問題数と評価方法を表示し、問題数が少ないときは「参考値」とする。
              </li>
              <li>
                一度の評価で能力を断定しない。評価は学習の手がかりとして使ってほしい。
              </li>
              <li>
                演習の評価基準を改訂しても、過去の結果は当時の基準のまま残る。
              </li>
            </ul>
            <p>
              <Link href="/abilities/">6つの能力と演習の一覧</Link> ／{" "}
              <Link href="/progress/">自分の学習記録</Link>
            </p>
          </Section>

          <Section
            id="editorial"
            en="EDITORIAL POLICY"
            title="記述と出典の方針"
          >
            <p>本文では、主張の性質がわかるように次のラベルで区別している。</p>
            <dl>
              {(
                [
                  ["fact", "史料・観測・統計などによって確認されている事柄。"],
                  [
                    "theory",
                    "研究者の間で提唱・検討されている理論や説。対立する説がある場合は併記する。",
                  ],
                  [
                    "hypothesis",
                    "まだ十分に検証されていない、検証を待つ主張。",
                  ],
                  [
                    "interpretation",
                    "事実や学説をどう読むかについての見方。執筆者や研究者によって異なりうる。",
                  ],
                ] as const
              ).map(([kind, text]) => (
                <div key={kind}>
                  <dt>
                    <span
                      className={`${s.part("claim")} ${s.part(`claim-${kind}`)}`}
                    >
                      {CLAIM_KINDS[kind]}
                    </span>
                  </dt>
                  <dd>{text}</dd>
                </div>
              ))}
            </dl>
            <ul>
              <li>
                主要な主張には出典を付け、可能な限り一次資料や学術的な資料を優先する。出典は各ページ末尾と
                <Link href="/resources/">参考文献</Link>にまとめている。
              </li>
              <li>
                複数の学説がある場合は対立する見解も扱い、特定の立場を唯一の正解として提示しない。
              </li>
              <li>
                初学者向けの説明を本文とし、専門的な内容は「専門的な補足」として折りたたんで区別する。わかりやすさのために専門的な内容を過度に単純化しない。
              </li>
              <li>
                特定の分野や思想に偏らないよう、扱う分野と立場の幅を意識する。
              </li>
            </ul>
          </Section>

          <Section id="privacy" en="PRIVACY" title="学習記録とプライバシー">
            <ul>
              <li>会員登録やログインは不要。</li>
              <li>
                演習の結果と自信度は、お使いのブラウザ（localStorage）にのみ保存し、サーバーには送信しない。記述問題の解答文は保存しない。
              </li>
              <li>
                記録は<Link href="/progress/">学習記録</Link>
                のページから確認・削除できる。ブラウザのデータを消去した場合や、別の端末・ブラウザでは記録は引き継がれない。
              </li>
            </ul>
          </Section>

          <Section id="operation" en="OPERATION" title="運営と更新">
            <ul>
              <li>
                コンテンツは、公開前に内容・出典・表現を確認することを原則としている。
              </li>
              <li>各ページに公開日・最終更新日・編集履歴を表示している。</li>
              <li>
                コンテンツは順次追加・改訂している。現在準備中の分野もある。
              </li>
              <li>
                内容には正確を期しているが、学問の進展により記述が古くなる場合がある。重要な判断に用いる際は、示した出典や最新の文献もあわせて確認してほしい。
              </li>
            </ul>
          </Section>
        </div>
      </ArticleLayout>
    </Container>
  )
}
export default AboutPage
