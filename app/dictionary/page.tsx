import Link from "next/link"
import { EntryList } from "@/components/content/entry-list"
import { Section } from "@/components/content/section"
import { Breadcrumbs } from "@/components/layout/breadcrumbs"
import { Container, PageHeader } from "@/components/layout/site"
import { getAll } from "@/lib/content/repository"
import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  title: "辞典",
  description:
    "学問の基本用語・概念を五十音順に収録。定義と詳細解説、成立背景、具体例、類似・対立・上位概念を整理している。",
  path: "/dictionary/",
})

const ROWS = [
  "あ",
  "か",
  "さ",
  "た",
  "な",
  "は",
  "ま",
  "や",
  "ら",
  "わ",
] as const
const ROW_CHARS: Record<(typeof ROWS)[number], string> = {
  あ: "ぁあぃいぅうぇえぉおゔ",
  か: "かがきぎくぐけげこご",
  さ: "さざしじすずせぜそぞ",
  た: "ただちぢっつづてでとど",
  な: "なにぬねの",
  は: "はばぱひびぴふぶぷへべぺほぼぽ",
  ま: "まみむめも",
  や: "ゃやゅゆょよ",
  ら: "らりるれろ",
  わ: "ゎわゐゑをん",
}
const rowOf = (reading: string) =>
  ROWS.find((r) => ROW_CHARS[r].includes(reading[0])) ?? "わ"

const DictionaryIndexPage = () => {
  const entries = getAll("dictionary").sort((a, b) =>
    a.data.reading.localeCompare(b.data.reading, "ja")
  )
  const rows = ROWS.map((r) => ({
    row: r,
    items: entries.filter((e) => rowOf(e.data.reading) === r),
  }))
  return (
    <Container>
      <Breadcrumbs items={[{ href: "/dictionary/", label: "辞典" }]} />
      <PageHeader
        title="辞典"
        lead={`${entries.length}項目。講義本文の用語からもリンクしている。`}
      />
      <nav aria-label="五十音索引">
        <ul
          style={{
            listStyle: "none",
            padding: 0,
            display: "flex",
            flexWrap: "wrap",
            gap: "0.5rem",
          }}
        >
          {rows.map(({ row, items }) => (
            <li key={row}>
              {items.length > 0 ? (
                <Link href={`#row-${row}`}>{row}行</Link>
              ) : (
                <span style={{ color: "var(--color-subtle)" }}>{row}行</span>
              )}
            </li>
          ))}
        </ul>
      </nav>
      {rows
        .filter((r) => r.items.length > 0)
        .map(({ row, items }) => (
          <Section key={row} id={`row-${row}`} title={`${row}行`}>
            <EntryList items={items} grid />
          </Section>
        ))}
    </Container>
  )
}
export default DictionaryIndexPage
