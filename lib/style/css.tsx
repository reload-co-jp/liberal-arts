/**
 * ゼロランタイムの CSS-in-JS。
 *
 * コンポーネントと同じファイルにスタイルを書き、React 19 の <style href precedence> で
 * <head> に挿入する。同じ href のスタイルは React が重複排除するため、
 * 何度レンダリングしても1回だけ出力される。サーバーコンポーネントでも動作し、
 * 静的書き出し時に HTML に埋め込まれる。
 *
 *   const s = css("card", `
 *     & { padding: 1rem; }
 *     & a:hover { text-decoration: underline; }
 *     @media (min-width: 48rem) { & { padding: 2rem; } }
 *   `)
 *   <><s.Style /><div className={s.className} /></>
 *
 * `&` はクラスセレクタ（.la-card）に置換される。
 */
import type { FC } from "react"

export type StyleSheet = {
  className: string
  Style: FC
  /** 子要素用の補助クラス名（`${className}-${suffix}`） */
  part: (suffix: string) => string
}

const minify = (text: string) =>
  text
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{};:,>])\s*/g, "$1")
    .trim()

export const css = (name: string, rules: string): StyleSheet => {
  const className = `la-${name}`
  const text = minify(rules.replace(/&/g, `.${className}`))
  const Style: FC = () => (
    <style href={className} precedence="medium">
      {text}
    </style>
  )
  Style.displayName = `Style(${name})`
  return { className, Style, part: (suffix) => `${className}-${suffix}` }
}

/** グローバルスタイル（リセット・デザイントークン） */
export const globalCss = (name: string, rules: string): FC => {
  const text = minify(rules)
  const Style: FC = () => (
    <style href={`la-global-${name}`} precedence="low">
      {text}
    </style>
  )
  Style.displayName = `GlobalStyle(${name})`
  return Style
}

export const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")
