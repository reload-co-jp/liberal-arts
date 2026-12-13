import type { FC } from "react"
import { css } from "@/lib/style/css"

const s = css(
  "updated",
  `
  & { font-size: 0.8rem; color: var(--color-muted); margin-top: 3rem; border-top: 1px solid var(--color-border); padding-top: 1rem; }
  & summary { cursor: pointer; }
  & ul { padding-left: 1.25rem; margin-top: 0.4rem; }
`
)

export const UpdateInfo: FC<{
  createdAt: string
  updatedAt: string
  history: { date: string; summary: string }[]
}> = ({ createdAt, updatedAt, history }) => (
  <div className={s.className}>
    <s.Style />
    <p>
      公開日 <time dateTime={createdAt}>{createdAt}</time> ／ 最終更新{" "}
      <time dateTime={updatedAt}>{updatedAt}</time>
    </p>
    {history.length > 0 && (
      <details>
        <summary>編集履歴（{history.length}件）</summary>
        <ul>
          {history.map((h) => (
            <li key={`${h.date}-${h.summary}`}>
              <time dateTime={h.date}>{h.date}</time>：{h.summary}
            </li>
          ))}
        </ul>
      </details>
    )}
  </div>
)
