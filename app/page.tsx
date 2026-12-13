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

const hero = css(
  "hero",
  `
  & { position: relative; overflow: hidden; background: linear-gradient(180deg, #fff 0%, var(--color-bg) 100%); }
  /* 斜めに重なる淡い面（装飾） */
  & .la-hero-planes { position: absolute; inset: 0; pointer-events: none;
    background:
      linear-gradient(118deg, transparent 0 48%, rgba(92, 173, 202, 0.07) 48% 62%, transparent 62%),
      linear-gradient(152deg, transparent 0 58%, rgba(241, 75, 162, 0.05) 58% 74%, transparent 74%),
      linear-gradient(28deg, transparent 0 70%, rgba(162, 32, 65, 0.035) 70% 86%, transparent 86%); }
  & .la-hero-shard { position: absolute; pointer-events: none; background: var(--gradient-line); opacity: 0.85; }
  & .la-hero-shard.s1 { width: 3.2rem; height: 3.2rem; right: 8%; top: 14%; clip-path: polygon(50% 0, 100% 60%, 30% 100%); }
  & .la-hero-shard.s2 { width: 1.6rem; height: 1.6rem; right: 22%; top: 8%; clip-path: polygon(0 20%, 100% 0, 60% 100%); opacity: 0.6; }
  & .la-hero-shard.s3 { width: 2.2rem; height: 2.2rem; left: 4%; bottom: 18%; clip-path: polygon(20% 0, 100% 40%, 0 100%); opacity: 0.5; }
  & .la-hero-inner { position: relative; max-width: var(--width-page); margin: 0 auto; padding: 3rem 1rem 5.5rem;
    display: grid; gap: 2rem; }
  & .la-hero-en { display: flex; align-items: center; gap: 0.75rem; font-family: var(--font-en); font-weight: 700;
    font-size: 0.72rem; letter-spacing: 0.2em; color: var(--color-accent); }
  & .la-hero-en::before { content: ""; width: 3rem; height: 2px; background: var(--gradient-line); }
  & h1 { font-family: var(--font-serif); font-weight: 500; font-size: 2.3rem; line-height: 1.55; letter-spacing: 0.12em;
    color: var(--color-ink); margin-top: 1rem; }
  & h1 em { font-style: normal; font-weight: 600; color: var(--color-accent); }
  & .la-hero-lead { margin-top: 1.25rem; color: var(--color-muted); font-size: 0.92rem; line-height: 2.1; max-width: 32rem; }
  & .la-hero-cta { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 1.75rem; }
  & .la-hero-cta a { display: inline-flex; align-items: center; gap: 0.6rem; padding: 0.8rem 1.4rem; border-radius: var(--radius);
    font-weight: 700; font-size: 0.9rem; letter-spacing: 0.06em; text-decoration: none; border: 1px solid var(--color-accent); }
  & .la-hero-cta a:first-child { background: var(--color-accent); color: #fff; }
  & .la-hero-cta a:last-child { background: #fff; color: var(--color-accent); }
  & .la-hero-cta a::after { content: "→"; font-size: 0.8rem; }
  & .la-hero-stats { list-style: none; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.75rem; align-self: center; }
  & .la-hero-stats li { background: rgba(255, 255, 255, 0.9); border-radius: var(--radius); box-shadow: var(--shadow-card);
    padding: 1rem 1.1rem; position: relative; overflow: hidden; }
  & .la-hero-stats li::before { content: ""; position: absolute; inset: 0 0 auto; height: 3px; background: var(--gradient-line); }
  & .la-hero-stats a { text-decoration: none; color: var(--color-ink); display: grid; gap: 0.1rem; }
  & .la-hero-stats a::after { content: ""; position: absolute; inset: 0; }
  & .la-hero-stats b { font-family: var(--font-en); font-weight: 900; font-size: 1.9rem; line-height: 1.1; color: var(--color-accent); }
  & .la-hero-stats span { font-size: 0.8rem; font-weight: 700; }
  & .la-hero-stats small { font-family: var(--font-en); font-size: 0.6rem; letter-spacing: 0.16em; color: var(--color-subtle); }
  ${mq.md} {
    & .la-hero-inner { grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); padding: 5rem 1.5rem 7rem; gap: 3rem; }
    & h1 { font-size: 3.4rem; }
    & .la-hero-lead { font-size: 0.98rem; }
  }
`
)

const home = css(
  "home",
  `
  & .la-home-pickup { position: relative; z-index: 1; margin-top: -4rem; background: var(--color-surface); border-radius: 12px;
    box-shadow: var(--shadow-card); padding: 1.5rem 1.25rem; display: grid; gap: 1rem; }
  & .la-home-pickup h2 { display: flex; align-items: center; gap: 0.75rem; font-family: var(--font-en); font-weight: 900;
    font-size: 0.95rem; letter-spacing: 0.12em; color: var(--color-ink); }
  & .la-home-pickup h2::before { content: ""; width: 3.5rem; height: 3px; background: var(--gradient-line); }
  & .la-home-pickup .la-entry-list li { box-shadow: none; border: 1px solid var(--color-border); }
  & .la-home-abilities { list-style: none; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.75rem; counter-reset: ability; }
  & .la-home-abilities li { background: var(--color-surface); border-radius: var(--radius); box-shadow: var(--shadow-card);
    padding: 1.25rem 1.25rem 1.1rem; position: relative; overflow: hidden; counter-increment: ability; transition: box-shadow 0.2s, transform 0.2s; }
  & .la-home-abilities li:hover { box-shadow: var(--shadow-hover); transform: translateY(-2px); }
  & .la-home-abilities li::before { content: counter(ability, decimal-leading-zero); font-family: var(--font-en); font-weight: 900;
    font-size: 2rem; line-height: 1; background: var(--gradient-line); -webkit-background-clip: text; background-clip: text; color: transparent; }
  & .la-home-abilities a { display: block; margin-top: 0.4rem; font-family: var(--font-serif); font-weight: 600; font-size: 1.15rem;
    letter-spacing: 0.06em; text-decoration: none; color: var(--color-ink); }
  & .la-home-abilities a::after { content: ""; position: absolute; inset: 0; }
  & .la-home-abilities p { font-size: 0.85rem; color: var(--color-muted); margin-top: 0.25rem; }
  & form { display: flex; gap: 0.5rem; max-width: 36rem; margin: 0 auto; width: 100%; }
  & form input { flex: 1; padding: 0.75rem 1rem; border: 1px solid var(--color-border); border-radius: var(--radius); background: #fff; min-width: 0; box-shadow: var(--shadow-card); }
  & form button { padding: 0.75rem 1.25rem; border: 0; background: var(--color-accent); color: #fff; border-radius: var(--radius); font-weight: 700; cursor: pointer; }
  & .la-home-links { text-align: center; display: flex; justify-content: center; flex-wrap: wrap; gap: 0.75rem 1.5rem; font-weight: 700; font-size: 0.9rem; }
  & .la-home-links a { text-decoration: none; }
  & .la-home-links a::after { content: " →"; }
  ${mq.md} {
    & .la-home-pickup { padding: 2rem 2.25rem; margin-top: -4.5rem; }
    & .la-home-abilities { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
`
)

const HomePage = () => {
  const courses = getAll("course").sort((a, b) => a.data.level - b.data.level)
  const topics = getAll("topic")
  const disciplines = getAll("discipline")
    .filter((d) => !d.data.parent)
    .sort((a, b) => a.data.order - b.data.order)
  const lectures = getAll("lecture")
  const recent = [...lectures]
    .sort((a, b) => b.data.updatedAt.localeCompare(a.data.updatedAt))
    .slice(0, 6)
  const firstLecture = [...lectures].sort(
    (a, b) => a.data.level - b.data.level
  )[0]
  const pickup = [courses[0], topics[0], firstLecture].filter(Boolean)
  const stats = [
    {
      href: "/disciplines/",
      n: getAll("discipline").length,
      label: "学問分野",
      en: "DISCIPLINES",
    },
    { href: "/lectures/", n: lectures.length, label: "講義", en: "LECTURES" },
    {
      href: "/dictionary/",
      n: getAll("dictionary").length,
      label: "辞典",
      en: "DICTIONARY",
    },
    {
      href: "/exercises/",
      n: getAll("exercise").length,
      label: "演習",
      en: "EXERCISES",
    },
  ]

  return (
    <>
      <div className={hero.className}>
        <hero.Style />
        <div className={hero.part("planes")} aria-hidden />
        <span className={`${hero.part("shard")} s1`} aria-hidden />
        <span className={`${hero.part("shard")} s2`} aria-hidden />
        <span className={`${hero.part("shard")} s3`} aria-hidden />
        <div className={hero.part("inner")}>
          <div>
            <p className={hero.part("en")}>AKIHABARA LIBERAL ARTS</p>
            <h1>
              知識を、
              <br />
              <em>考える力</em>に。
            </h1>
            <p className={hero.part("lead")}>
              {site.name}
              は、幅広い学問分野を体系的に学び、未知の事象を理解・分析・説明するための力を身につける、だれでも学べる教育サイトです。知識の量ではなく、知識を使って考える力を「教養」と考えます。
            </p>
            <div className={hero.part("cta")}>
              {courses[0] && (
                <Link href={hrefOf(courses[0])}>はじめてのコース</Link>
              )}
              <Link href="/disciplines/">学問分野から選ぶ</Link>
            </div>
          </div>
          <ul className={hero.part("stats")}>
            {stats.map((s) => (
              <li key={s.href}>
                <Link href={s.href}>
                  <small>{s.en}</small>
                  <b>{s.n}</b>
                  <span>{s.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <Container>
        <div className={home.className}>
          <home.Style />
          {pickup.length > 0 && (
            <section className={home.part("pickup")} aria-labelledby="pickup-h">
              <h2 id="pickup-h">PICK UP</h2>
              <EntryList items={pickup} showType grid={3} />
            </section>
          )}

          <Section
            center
            title="育てる6つの能力"
            en="ABILITIES"
            lead="すべての演習は、評価対象となる能力を明示しています。"
          >
            <ul className={home.part("abilities")}>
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
              center
              title="コースで学ぶ"
              en="COURSES"
              lead="何から始めればよいか迷ったら、順番に並んだコースに沿って進めましょう。"
            >
              <EntryList items={courses} />
            </Section>
          )}

          <Section center title="学問分野から学ぶ" en="DISCIPLINES">
            <EntryList items={disciplines} grid={3} />
          </Section>

          {topics.length > 0 && (
            <Section center title="分野を横断して考える" en="TOPICS">
              <EntryList items={topics} />
            </Section>
          )}

          <Section center title="最近更新された講義" en="LECTURES">
            <EntryList items={recent} grid />
            <p className={home.part("links")}>
              <Link href="/lectures/">講義一覧</Link>
              <Link href="/dictionary/">辞典</Link>
              <Link href="/exercises/">演習</Link>
            </p>
          </Section>

          <Section center title="キーワードで探す" en="SEARCH">
            <form action="/search/" role="search">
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
          </Section>
        </div>
      </Container>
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
    </>
  )
}
export default HomePage
