import type { FC } from "react"

/** 構造化データ（JSON-LD）。</script> の混入を防ぐため < をエスケープする */
export const JsonLd: FC<{ data: Record<string, unknown> }> = ({ data }) => (
  <script
    type="application/ld+json"
    dangerouslySetInnerHTML={{
      __html: JSON.stringify(data).replace(/</g, "\\u003c"),
    }}
  />
)
