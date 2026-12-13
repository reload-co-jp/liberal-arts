/** サイト全体の設定。公開 URL は環境変数で上書きできる。 */
export const BASE_PATH =
  process.env.NODE_ENV === "production" ? "/liberal-arts" : ""

export const site = {
  name: "秋葉原教養大学",
  shortName: "秋葉原教養大学",
  description:
    "幅広い学問分野の知識を体系的に学び、未知の事象を理解・分析・説明するための力を身につける、一般公開型の教育サイト。",
  /** 末尾スラッシュなし。basePath を含む公開 URL */
  url: (
    process.env.NEXT_PUBLIC_SITE_URL ??
    "https://reload-co-jp.github.io/liberal-arts"
  ).replace(/\/$/, ""),
  locale: "ja_JP",
} as const

/** サイト内パス（basePath を含まない、先頭スラッシュあり）→ 絶対 URL */
export const absoluteUrl = (pathname: string) => `${site.url}${pathname}`
