import { isValidElement, type ReactNode } from "react"

/** 見出しテキスト → アンカー ID（目次と本文で同じ規則を使う） */
export const headingId = (text: string) =>
  "h-" +
  text
    .trim()
    .replace(/[\s\u3000]+/g, "-")
    .replace(/[^\p{L}\p{N}\-ー]/gu, "")

export const textOf = (node: ReactNode): string => {
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return node.map(textOf).join("")
  if (isValidElement<{ children?: ReactNode }>(node))
    return textOf(node.props.children)
  return ""
}

/** MDX ソースから見出し（##, ###）を抽出する。コードブロック内は除外 */
export const extractHeadings = (source: string) =>
  [
    ...source.replace(/^```[\s\S]*?^```/gm, "").matchAll(/^(#{2,3})\s+(.+)$/gm),
  ].map((m) => {
    const text = m[2]
      .replace(/<[^>]+>/g, "")
      .replace(/[*_`]/g, "")
      .trim()
    return { depth: m[1].length, text, id: headingId(text) }
  })
