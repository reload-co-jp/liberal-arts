import Link from "next/link"
import { EntryList } from "@/components/content/entry-list"
import { JsonLd } from "@/components/content/json-ld"
import { Section } from "@/components/content/section"
import { Container } from "@/components/layout/site"
import { getAll, getTaxonomy, hrefOf } from "@/lib/content/repository"
import { pageMetadata } from "@/lib/seo"
import { absoluteUrl, site } from "@/lib/site"
import { css } from "@/lib/style/css"
import { mq } from "@/lib/style/tokens"

export const metadata = {
  ...pageMetadata({
    title: site.name,
    description: site.description,
    path: "/",
  }),
  title: { absolute: site.name },
}

const s = css(
  "home",
  `
  & .la-home-hero { padding: 1rem 0 1.5rem; display: grid; gap: 1rem; max-width: var(--width-prose); }
  & .la-home-hero h1 { font-size: 1.9rem; letter-spacing: 0.04em; }
  & .la-home-hero p { color: var(--color-muted); font-size: 1.02rem; }
  & .la-home-cta { display: flex; flex-wrap: wrap; gap: 0.75rem; }
  & .la-home-cta a { padding: 0.6rem 1.1rem; border-radius: var(--radius); font-weight: 700; text-decoration: none; border: 1px solid var(--color-accent); }
  & .la-home-cta a:first-child { background: var(--color-accent); color: #fff; }
  & .la-home-abilities { list-style: none; padding: 0; display: grid; gap: 0.75rem; }
  & .la-home-abilities li { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius); padding: 0.8rem 1rem; }
  & .la-home-abilities a { font-weight: 700; text-decoration: none; }
  & .la-home-abilities p { font-size: 0.875rem; color: var(--color-muted); }
  & form { display: flex; gap: 0.5rem; max-width: var(--width-prose); }
  & form input { flex: 1; padding: 0.6rem 0.8rem; border: 1px solid var(--color-subtle); border-radius: var(--radius); background: #fff; min-width: 0; }
  & form button { padding: 0.6rem 1rem; border: 1px solid var(--color-accent); background: var(--color-surface); color: var(--color-accent); border-radius: var(--radius); font-weight: 700; cursor: pointer; }
  ${mq.md} {
    & .la-home-hero { padding: 2.5rem 0 2rem; }
    & .la-home-hero h1 { font-size: 2.4rem; }
    & .la-home-abilities { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
`
)

const HomePage = () => {
  const courses = getAll("course").sort((a, b) => a.data.level - b.data.level)
  const firstCourse = courses[0]
  const disciplines = getAll("discipline")
    .filter((d) => !d.data.parent)
    .sort((a, b) => a.data.order - b.data.order)
  const lectures = getAll("lecture")
    .sort((a, b) => b.data.updatedAt.localeCompare(a.data.updatedAt))
    .slice(0, 6)

  return (
    <Container>
      <div className={s.className}>
        <s.Style />
        <div className={s.part("hero")}>
          <h1>{site.name}</h1>
          <p>
            幅広い学問分野の知識を体系的に学び、未知の事象を理解・分析・説明するための力を身につける。
            知識の量ではなく、知識を使って考える力を「教養」と考える。
          </p>
          <div className={s.part("cta")}>
            {firstCourse && (
              <Link href={hrefOf(firstCourse)}>はじめてのコースへ</Link>
            )}
            <Link href="/disciplines/">学問分野から選ぶ</Link>
          </div>
        </div>

        <form
          action={`${process.env.NODE_ENV === "production" ? "/liberal-arts" : ""}/search/`}
          role="search"
        >
          <label htmlFor="home-q" className="la-visually-hidden">
            サイト内検索
          </label>
          <input
            id="home-q"
            name="q"
            type="search"
            placeholder="用語・講義を検索（例：帰納）"
          />
          <button type="submit">検索</button>
        </form>

        <Section
          title="育てる6つの能力"
          lead="すべての演習は、評価対象となる能力を明示している。"
        >
          <ul className={s.part("abilities")}>
            {getTaxonomy().abilities.map((a) => (
              <li key={a.id}>
                <Link href={`/abilities/${a.id}/`}>{a.name}</Link>
                <p>{a.description}</p>
              </li>
            ))}
          </ul>
        </Section>

        {courses.length > 0 && (
          <Section
            title="コースで学ぶ"
            lead="何から始めればよいか迷ったら、順番に並んだコースに沿って進めよう。"
          >
            <EntryList items={courses} />
          </Section>
        )}

        <Section title="学問分野から学ぶ">
          <EntryList items={disciplines} grid />
        </Section>

        <Section title="分野を横断して考える">
          <EntryList items={getAll("topic")} />
        </Section>

        <Section title="最近更新された講義">
          <EntryList items={lectures} />
          <p>
            <Link href="/lectures/">講義一覧へ</Link> ／{" "}
            <Link href="/dictionary/">辞典へ</Link> ／{" "}
            <Link href="/exercises/">演習へ</Link>
          </p>
        </Section>
      </div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: site.name,
          url: absoluteUrl("/"),
          inLanguage: "ja",
          potentialAction: {
            "@type": "SearchAction",
            target: `${absoluteUrl("/search/")}?q={search_term_string}`,
            "query-input": "required name=search_term_string",
          },
        }}
      />
    </Container>
  )
}
export default HomePage
