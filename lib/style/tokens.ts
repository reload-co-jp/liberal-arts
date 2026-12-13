/**
 * デザイントークン。CSS カスタムプロパティとして :root に定義し、各コンポーネントは var() で参照する。
 * 装飾よりも情報構造と可読性を優先する（設計指針 7）。
 */
export const tokens = {
  color: {
    bg: "#fbfaf7",
    surface: "#ffffff",
    ink: "#1d2125",
    muted: "#5a636d",
    subtle: "#8a9199",
    border: "#e2ded5",
    accent: "#1f4e8c",
    accentSoft: "#e8eef7",
    focus: "#2f6fd0",
    ok: "#1f7a4d",
    okSoft: "#e6f3ec",
    ng: "#b3261e",
    ngSoft: "#fbeceb",
    warn: "#8a5a00",
    warnSoft: "#fbf3e2",
  },
  font: {
    sans: '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Noto Sans JP", "Yu Gothic UI", Meiryo, system-ui, sans-serif',
    serif: '"Hiragino Mincho ProN", "Noto Serif JP", "Yu Mincho", serif',
    mono: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
  },
  width: {
    prose: "42rem",
    page: "72rem",
  },
  radius: "6px",
} as const

/** トークン → CSS カスタムプロパティ宣言 */
export const tokenDeclarations = (): string => {
  const lines: string[] = []
  const walk = (prefix: string, obj: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(obj)) {
      const name = `${prefix}-${k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`
      if (typeof v === "string") lines.push(`${name}: ${v};`)
      else walk(name, v as Record<string, unknown>)
    }
  }
  walk("-", tokens)
  return lines.join("\n")
}

/** メディアクエリ（モバイルファースト） */
export const mq = {
  md: "@media (min-width: 48rem)",
  lg: "@media (min-width: 64rem)",
} as const
