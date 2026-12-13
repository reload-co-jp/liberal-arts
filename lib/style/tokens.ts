/**
 * デザイントークン。CSS カスタムプロパティとして :root に定義し、各コンポーネントは var() で参照する。
 * 装飾よりも情報構造と可読性を優先する（設計指針 7）。
 */
export const tokens = {
  color: {
    bg: "#f5f5f9",
    surface: "#ffffff",
    ink: "#262626",
    muted: "#5c5f6b",
    subtle: "#8d90a0",
    border: "#e3e4ee",
    /** 主色（えんじ） */
    accent: "#a22041",
    accentSoft: "#f8eaed",
    /** グラデーションの両端（えんじ→金） */
    gradStart: "#a22041",
    gradEnd: "#d9a441",
    focus: "#2f6fd0",
    ok: "#1f7a4d",
    okSoft: "#e6f3ec",
    ng: "#c0264f",
    ngSoft: "#fdecf1",
    warn: "#8a5a00",
    warnSoft: "#fbf3e2",
  },
  gradient: {
    /** 見出し下線・カード上辺などに使うえんじ→金の帯 */
    line: "linear-gradient(90deg, #a22041 5%, #c9623f 50%, #d9a441 95%)",
  },
  font: {
    sans: 'var(--nf-sans), "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic UI", Meiryo, system-ui, sans-serif',
    serif:
      'var(--nf-serif), "Hiragino Mincho ProN", "Yu Mincho", "YuMincho", serif',
    en: 'var(--nf-en), "Helvetica Neue", Arial, sans-serif',
    mono: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
  },
  width: {
    prose: "44rem",
    page: "72rem",
  },
  radius: "4px",
  shadow: {
    card: "0 2px 12px rgba(0, 0, 102, 0.06)",
    hover: "0 8px 24px rgba(0, 0, 102, 0.12)",
  },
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
