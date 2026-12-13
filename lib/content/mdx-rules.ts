/**
 * MDX 本文で使えるコンポーネントと、本文から参照 ID を抽出する規則。
 * 検証処理（Node のみ）と表示処理（React）の双方から参照するため、React に依存させない。
 */
import type { ContentType } from "./schema"

/** 本文で利用できる共通コンポーネント。ここにないコンポーネントは検証エラーにする。 */
export const MDX_COMPONENTS = {
  /** 専門用語 → 辞典へのリンク。<Term id="dic_0001">演繹</Term> */
  Term: { refTypes: ["dictionary"] },
  /** 出典。<Cite id="res_0001" page="12" /> */
  Cite: { refTypes: ["resource"] },
  /** 他コンテンツへのリンク。<Ref id="lec_0001">講義名</Ref> */
  Ref: {
    refTypes: [
      "discipline",
      "lecture",
      "dictionary",
      "exercise",
      "course",
      "topic",
    ],
  },
  /** 主張の種類の明示。<Claim kind="theory">…</Claim> */
  Claim: { refTypes: [] },
  /** 補足・注意 */
  Note: { refTypes: [] },
  /** 専門的な補足（初学者向け説明と区別する） */
  Advanced: { refTypes: [] },
  /** 具体例 */
  Example: { refTypes: [] },
  /** 理解度確認 */
  Check: { refTypes: [] },
  /** 発展的な考察 */
  Think: { refTypes: [] },
  /** 演習の空欄。<Blank id="A" /> */
  Blank: { refTypes: [] },
} as const satisfies Record<string, { refTypes: readonly ContentType[] }>

export type MdxComponentName = keyof typeof MDX_COMPONENTS

export const CLAIM_KINDS = {
  fact: "事実",
  theory: "学説",
  hypothesis: "仮説",
  interpretation: "解釈",
} as const

/** コードブロック・インラインコードを除去する（その中の記法は検証対象外） */
const stripCode = (source: string) =>
  source.replace(/^```[\s\S]*?^```/gm, "").replace(/`[^`\n]*`/g, "")

export type MdxScan = {
  components: { name: string; line: number }[]
  refs: { component: string; id: string; line: number }[]
  attributes: { component: string; name: string; value: string; line: number }[]
  esm: { line: number; text: string }[]
  expressions: { line: number; text: string }[]
}

const lineOf = (source: string, index: number) =>
  source.slice(0, index).split("\n").length

/** MDX 本文を走査し、使われているコンポーネント・参照 ID・import/export を抽出する */
export const scanMdx = (raw: string): MdxScan => {
  const source = stripCode(raw)
  const scan: MdxScan = {
    components: [],
    refs: [],
    attributes: [],
    esm: [],
    expressions: [],
  }

  for (const m of source.matchAll(/<([A-Z][A-Za-z0-9]*)\b([^>]*)>/g)) {
    const [, name, attrs] = m
    const line = lineOf(source, m.index)
    scan.components.push({ name, line })
    for (const a of attrs.matchAll(/([a-zA-Z]+)="([^"]*)"/g)) {
      scan.attributes.push({ component: name, name: a[1], value: a[2], line })
      if (a[1] === "id" && name in MDX_COMPONENTS) {
        const def = MDX_COMPONENTS[name as MdxComponentName]
        if (def.refTypes.length > 0) {
          scan.refs.push({ component: name, id: a[2], line })
        }
      }
    }
  }

  for (const m of source.matchAll(/^(import|export)\s.*$/gm)) {
    scan.esm.push({ line: lineOf(source, m.index), text: m[0] })
  }
  for (const m of source.matchAll(/(?<!\\)\{[^}\n]*\}/g)) {
    scan.expressions.push({ line: lineOf(source, m.index), text: m[0] })
  }
  return scan
}
