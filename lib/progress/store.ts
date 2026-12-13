/**
 * 学習記録（ブラウザの localStorage のみに保存。サーバーには送信しない）。
 *
 * - 客観評価（自動採点）と自己評価（評価基準にもとづく自己採点）を区別して保存する。
 * - 採点時点の gradingVersion・能力・評価種別をスナップショットとして保存するため、
 *   後から演習の評価基準を変更しても過去の記録は変わらない。
 * - 将来サーバー側に保存する場合も、この Attempt 形式をそのまま送れるようにしておく。
 */
export const STORAGE_KEY = "la-progress-v1"

export type Attempt = {
  exerciseId: string
  gradingVersion: number
  /** ISO 8601 */
  at: string
  /** objective: 自動採点 / self: 評価基準にもとづく自己採点 */
  mode: "objective" | "self"
  /** 0〜1 */
  score: number
  abilities: string[]
  measures: "knowledge" | "application"
  /** 自己評価による自信度（1〜5） */
  confidence?: number
}

type Store = { version: 1; attempts: Attempt[] }

const empty = (): Store => ({ version: 1, attempts: [] })

export const loadStore = (): Store => {
  if (typeof window === "undefined") return empty()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return empty()
    const parsed = JSON.parse(raw) as Store
    return parsed?.version === 1 && Array.isArray(parsed.attempts)
      ? parsed
      : empty()
  } catch {
    return empty()
  }
}

const save = (store: Store) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
    window.dispatchEvent(new Event("la-progress"))
  } catch {
    // 容量超過・プライベートモードなどでは保存しない
  }
}

export const recordAttempt = (attempt: Attempt) => {
  const store = loadStore()
  store.attempts.push(attempt)
  save(store)
}

/** 直近の試行に自信度を付与する */
export const setConfidence = (exerciseId: string, confidence: number) => {
  const store = loadStore()
  const last = [...store.attempts]
    .reverse()
    .find((a) => a.exerciseId === exerciseId)
  if (last) {
    last.confidence = confidence
    save(store)
  }
}

export const clearStore = () => save(empty())

export type AbilitySummary = {
  ability: string
  objective: { count: number; mean: number | null }
  self: { count: number; mean: number | null }
  knowledge: { count: number; mean: number | null }
  application: { count: number; mean: number | null }
  confidence: { count: number; mean: number | null }
}

const mean = (xs: number[]) =>
  xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null

/**
 * 能力別の集計。同じ演習（同じ採点版）は最新の試行のみを使う。
 * 版が異なる試行は別の評価として扱う。
 */
export const summarize = (
  attempts: Attempt[],
  abilityIds: string[]
): AbilitySummary[] => {
  const latest = new Map<string, Attempt>()
  for (const a of attempts) {
    const key = `${a.exerciseId}@${a.gradingVersion}`
    const prev = latest.get(key)
    if (!prev || prev.at <= a.at) latest.set(key, a)
  }
  const list = [...latest.values()]
  return abilityIds.map((ability) => {
    const rel = list.filter((a) => a.abilities.includes(ability))
    const pick = (f: (a: Attempt) => boolean) => {
      const xs = rel.filter(f).map((a) => a.score)
      return { count: xs.length, mean: mean(xs) }
    }
    const conf = rel.filter((a) => a.confidence !== undefined)
    return {
      ability,
      objective: pick((a) => a.mode === "objective"),
      self: pick((a) => a.mode === "self"),
      knowledge: pick((a) => a.measures === "knowledge"),
      application: pick((a) => a.measures === "application"),
      confidence: {
        count: conf.length,
        mean: mean(conf.map((a) => ((a.confidence ?? 1) - 1) / 4)),
      },
    }
  })
}

/** この件数未満の評価は「参考値」として表示する */
export const RELIABLE_COUNT = 3
