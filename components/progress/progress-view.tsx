"use client"

import Link from "next/link"
import { useSyncExternalStore, type FC } from "react"
import {
  RELIABLE_COUNT,
  STORAGE_KEY,
  clearStore,
  loadStore,
  summarize,
  type Attempt,
} from "@/lib/progress/store"
import { css } from "@/lib/style/css"

const s = css(
  "progress",
  `
  & { display: grid; gap: 2rem; }
  & .la-progress-table-wrap { overflow-x: auto; }
  & table { border-collapse: collapse; width: 100%; min-width: 40rem; font-size: 0.9rem; background: var(--color-surface); }
  & th, & td { border: 1px solid var(--color-border); padding: 0.5rem 0.6rem; text-align: left; vertical-align: top; }
  & thead th { background: var(--color-accent-soft); font-size: 0.8rem; }
  & .la-progress-bar { height: 0.4rem; background: var(--color-border); border-radius: 999px; overflow: hidden; margin-top: 0.25rem; }
  & .la-progress-bar > span { display: block; height: 100%; background: var(--color-accent); }
  & .la-progress-ref { font-size: 0.72rem; color: var(--color-warn); background: var(--color-warn-soft); padding: 0 0.3rem; border-radius: 3px; margin-left: 0.3rem; }
  & .la-progress-muted { color: var(--color-subtle); }
  & .la-progress-note { font-size: 0.85rem; color: var(--color-muted); }
  & ul.la-progress-history { list-style: none; padding: 0; display: grid; gap: 0.4rem; font-size: 0.9rem; }
  & button { border: 1px solid var(--color-ng); color: var(--color-ng); background: var(--color-surface); padding: 0.4rem 0.9rem; border-radius: var(--radius); cursor: pointer; }
  & h2 { font-size: 1.15rem; margin-bottom: 0.75rem; }
`
)

type Props = {
  abilities: { id: string; name: string; description: string }[]
  exercises: Record<
    string,
    { title: string; href: string; gradingVersion: number }
  >
}

const subscribe = (cb: () => void) => {
  const onStorage = (e: StorageEvent) => e.key === STORAGE_KEY && cb()
  window.addEventListener("la-progress", cb)
  window.addEventListener("storage", onStorage)
  return () => {
    window.removeEventListener("la-progress", cb)
    window.removeEventListener("storage", onStorage)
  }
}
let snapshotRaw: string | null = null
let snapshot: Attempt[] = []
const getSnapshot = () => {
  const raw = window.localStorage.getItem(STORAGE_KEY)
  if (raw !== snapshotRaw) {
    snapshotRaw = raw
    snapshot = loadStore().attempts
  }
  return snapshot
}
const EMPTY: Attempt[] = []

const Score: FC<{ stat: { count: number; mean: number | null } }> = ({
  stat,
}) =>
  stat.mean === null ? (
    <span className={s.part("muted")}>—</span>
  ) : (
    <>
      {Math.round(stat.mean * 100)}%
      <span className={s.part("muted")}>（{stat.count}問）</span>
      {stat.count < RELIABLE_COUNT && (
        <span className={s.part("ref")}>参考値</span>
      )}
      <div className={s.part("bar")} aria-hidden>
        <span style={{ width: `${Math.round(stat.mean * 100)}%` }} />
      </div>
    </>
  )

export const ProgressView: FC<Props> = ({ abilities, exercises }) => {
  const attempts = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY)
  const summary = summarize(
    attempts,
    abilities.map((a) => a.id)
  )

  return (
    <div className={s.className}>
      <s.Style />
      <section>
        <h2>能力別の評価</h2>
        <div className={s.part("table-wrap")}>
          <table>
            <thead>
              <tr>
                <th scope="col">能力</th>
                <th scope="col">客観評価（自動採点）</th>
                <th scope="col">自己評価（評価基準）</th>
                <th scope="col">うち知識理解</th>
                <th scope="col">うち応用</th>
                <th scope="col">自信度</th>
              </tr>
            </thead>
            <tbody>
              {summary.map((row) => {
                const a = abilities.find((x) => x.id === row.ability)!
                return (
                  <tr key={row.ability}>
                    <th scope="row">
                      <Link href={`/abilities/${a.id}/`}>{a.name}</Link>
                    </th>
                    <td>
                      <Score stat={row.objective} />
                    </td>
                    <td>
                      <Score stat={row.self} />
                    </td>
                    <td>
                      <Score stat={row.knowledge} />
                    </td>
                    <td>
                      <Score stat={row.application} />
                    </td>
                    <td>
                      <Score stat={row.confidence} />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <ul
          className={s.part("note")}
          style={{ paddingLeft: "1.25rem", marginTop: "0.75rem" }}
        >
          <li>
            同じ演習は最新の結果のみを集計する。評価基準が改訂された演習は、改訂前後を別の評価として扱う。
          </li>
          <li>
            評価に使った問題が{RELIABLE_COUNT}
            問未満の能力は「参考値」と表示する。少数の結果で能力を断定しないこと。
          </li>
          <li>
            自己評価と自信度は本人の判断にもとづく値であり、自動採点とは区別している。
          </li>
        </ul>
      </section>

      <section>
        <h2>解答履歴（新しい順）</h2>
        {attempts.length === 0 ? (
          <p className={s.part("note")}>
            まだ記録がない。<Link href="/exercises/">演習</Link>
            に取り組むと、ここに表示される。
          </p>
        ) : (
          <ul className={s.part("history")}>
            {[...attempts]
              .reverse()
              .slice(0, 50)
              .map((a) => {
                const ex = exercises[a.exerciseId]
                return (
                  <li key={`${a.exerciseId}-${a.at}`}>
                    <time dateTime={a.at} className={s.part("muted")}>
                      {new Date(a.at).toLocaleString("ja-JP")}
                    </time>{" "}
                    {ex ? <Link href={ex.href}>{ex.title}</Link> : a.exerciseId}{" "}
                    — {a.mode === "objective" ? "自動採点" : "自己評価"}{" "}
                    {Math.round(a.score * 100)}%
                    {ex && ex.gradingVersion !== a.gradingVersion && (
                      <span className={s.part("ref")}>
                        旧基準（第{a.gradingVersion}版）
                      </span>
                    )}
                  </li>
                )
              })}
          </ul>
        )}
      </section>

      {attempts.length > 0 && (
        <section>
          <button
            type="button"
            onClick={() => {
              if (
                window.confirm(
                  "このブラウザに保存された学習記録をすべて削除します。元に戻せません。よろしいですか？"
                )
              )
                clearStore()
            }}
          >
            学習記録を削除する
          </button>
        </section>
      )}
    </div>
  )
}
