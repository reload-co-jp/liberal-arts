/** 自動採点（純粋関数。テスト対象） */
import type { ExerciseTask } from "@/lib/content/schema"

/** 穴埋めの表記ゆれを吸収する：Unicode 正規化・空白除去・英字小文字化・カタカナ→ひらがな */
export const normalizeAnswer = (s: string) =>
  s
    .normalize("NFKC")
    .replace(/[\s\u3000]/g, "")
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))

export type ObjectiveResult = { score: number; correct: boolean[] }

export const gradeChoice = (
  task: Extract<ExerciseTask, { format: "choice" }>,
  selected: string[]
): ObjectiveResult => {
  const answer = new Set(task.answer)
  const correct = task.choices.map(
    (c) => answer.has(c.id) === selected.includes(c.id)
  )
  return { score: correct.every(Boolean) ? 1 : 0, correct }
}

export const gradeTrueFalse = (
  task: Extract<ExerciseTask, { format: "truefalse" }>,
  answers: (boolean | undefined)[]
): ObjectiveResult => {
  const correct = task.statements.map((s, i) => answers[i] === s.answer)
  return { score: correct.filter(Boolean).length / correct.length, correct }
}

export const gradeFill = (
  task: Extract<ExerciseTask, { format: "fill" }>,
  answers: Record<string, string>
): ObjectiveResult => {
  const correct = task.blanks.map((b) =>
    b.accept.some(
      (a) => normalizeAnswer(a) === normalizeAnswer(answers[b.id] ?? "")
    )
  )
  return { score: correct.filter(Boolean).length / correct.length, correct }
}

/** 自己採点：各観点 0〜2 の評定を重みつきで 0〜1 に換算 */
export const gradeRubric = (
  rubric: { weight: number }[],
  ratings: (number | undefined)[]
): number => {
  const total = rubric.reduce((a, r) => a + r.weight * 2, 0)
  const got = rubric.reduce((a, r, i) => a + r.weight * (ratings[i] ?? 0), 0)
  return total === 0 ? 0 : got / total
}
