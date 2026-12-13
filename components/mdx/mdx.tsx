import { evaluate } from "@mdx-js/mdx"
import type { FC } from "react"
import * as runtime from "react/jsx-runtime"
import remarkGfm from "remark-gfm"
import { css } from "@/lib/style/css"
import { MdxStyle, mdxComponents, mdxScopeClass } from "./components"

const prose = css(
  "prose",
  `
  & { max-width: var(--width-prose); font-size: 1.02rem; line-height: 2; letter-spacing: 0.04em; }
  & > * + * { margin-top: 1.1em; }
  & h2 { font-family: var(--font-serif); font-weight: 600; font-size: 1.4rem; letter-spacing: 0.06em; margin-top: 2.8em; padding-bottom: 0.5em; position: relative; scroll-margin-top: 7rem; }
  & h2::after { content: ""; position: absolute; left: 0; bottom: 0; width: 2.5rem; height: 3px; background: var(--gradient-line); }
  & h3 { font-family: var(--font-serif); font-weight: 600; font-size: 1.15rem; letter-spacing: 0.05em; margin-top: 2em; padding-left: 0.75rem; border-left: 3px solid var(--color-accent); scroll-margin-top: 7rem; }
  & h2 + *, & h3 + * { margin-top: 0.8em; }
  & ul, & ol { padding-left: 1.5em; }
  & li + li { margin-top: 0.35em; }
  & li > p { margin: 0; }
  & strong { font-weight: 700; background: linear-gradient(transparent 65%, #fadbea 65%); }
  & blockquote { border-left: 3px solid var(--color-border); padding-left: 1em; color: var(--color-muted); }
  & code { font-family: var(--font-mono); font-size: 0.9em; background: var(--color-accent-soft); padding: 0.1em 0.3em; border-radius: 3px; }
  & pre { overflow-x: auto; background: var(--color-surface); border: 1px solid var(--color-border); padding: 1em; border-radius: var(--radius); }
  & pre code { background: none; padding: 0; }
  & table { border-collapse: collapse; width: 100%; font-size: 0.92em; display: block; overflow-x: auto; }
  & th, & td { border: 1px solid var(--color-border); padding: 0.4em 0.7em; text-align: left; vertical-align: top; }
  & th { background: var(--color-accent-soft); }
  & > :first-child { margin-top: 0; }
  & aside > * + *, & details > * + *, & .la-mdx-claim > div > * + * { margin-top: 0.6em; }
`
)

/** MDX 本文をビルド時に評価してレンダリングする（サーバーコンポーネント） */
export const Mdx: FC<{ source: string }> = async ({ source }) => {
  const { default: Content } = await evaluate(source, {
    ...runtime,
    remarkPlugins: [remarkGfm],
  })
  return (
    <div className={`${prose.className} ${mdxScopeClass}`}>
      <prose.Style />
      <MdxStyle />
      <Content components={mdxComponents} />
    </div>
  )
}
