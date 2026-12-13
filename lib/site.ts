/** サイト全体の設定。公開 URL は環境変数で上書きできる。 */
export const site = {
  name: "秋葉原教養大学",
  shortName: "秋葉原教養大学",
  description:
    "幅広い学問分野の知識を体系的に学び、未知の事象を理解・分析・説明するための力を身につける、一般公開型の教育サイト。",
  /** 末尾スラッシュなし。公開 URL */
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://la.reload.co.jp").replace(
    /\/$/,
    ""
  ),
  locale: "ja_JP",
  /** Google Analytics 測定 ID。環境変数で上書き、空文字で無効化 */
  gaMeasurementId: process.env.NEXT_PUBLIC_GA_ID ?? "G-381XVZ3LM5",
} as const

/** サイト内パス（先頭スラッシュあり）→ 絶対 URL */
export const absoluteUrl = (pathname: string) => `${site.url}${pathname}`
