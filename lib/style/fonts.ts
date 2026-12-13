/**
 * Web フォント（ビルド時に取得して自己ホストする）。
 * 見出し：Noto Serif JP（明朝）／本文：Noto Sans JP／英字ラベル：Roboto
 */
import { Noto_Sans_JP, Noto_Serif_JP, Roboto } from "next/font/google"

const sans = Noto_Sans_JP({
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--nf-sans",
  preload: false,
})
const serif = Noto_Serif_JP({
  weight: ["500", "600"],
  subsets: ["latin"],
  display: "swap",
  variable: "--nf-serif",
  preload: false,
})
const en = Roboto({
  weight: ["700", "900"],
  subsets: ["latin"],
  display: "swap",
  variable: "--nf-en",
})

export const fontVariables = [sans.variable, serif.variable, en.variable].join(
  " "
)
