"use client"

import { useId, useState, type FC, type ReactNode } from "react"
import type { Exercise } from "@/lib/content/schema"
import {
  gradeChoice,
  gradeFill,
  gradeRubric,
  gradeTrueFalse,
  type ObjectiveResult,
} from "@/lib/progress/grading"
import { recordAttempt, setConfidence } from "@/lib/progress/store"
import { css, cx } from "@/lib/style/css"

const s = css(
  "exercise",
  `
  & { display: grid; gap: 1.25rem; max-width: var(--width-prose); }
  & fieldset { border: 1px solid var(--color-border); border-radius: var(--radius); background: var(--color-surface); padding: 1rem; }
  & legend { font-weight: 700; padding: 0 0.4rem; font-size: 0.95rem; }
  & .la-exercise-options { list-style: none; padding: 0; display: grid; gap: 0.5rem; }
  & .la-exercise-option { display: flex; gap: 0.6rem; align-items: flex-start; padding: 0.6rem 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius); cursor: pointer; line-height: 1.7; }
  & .la-exercise-option:hover { border-color: var(--color-accent); }
  & .la-exercise-option input { margin-top: 0.45rem; flex: none; }
  & .la-exercise-ok { border-color: var(--color-ok); background: var(--color-ok-soft); }
  & .la-exercise-ng { border-color: var(--color-ng); background: var(--color-ng-soft); }
  & .la-exercise-feedback { font-size: 0.85rem; color: var(--color-muted); margin-top: 0.25rem; }
  & .la-exercise-mark { font-weight: 700; font-size: 0.85rem; }
  & .la-exercise-mark.ok { color: var(--color-ok); }
  & .la-exercise-mark.ng { color: var(--color-ng); }
  & .la-exercise-tf { display: grid; gap: 0.75rem; }
  & .la-exercise-tf-row { padding: 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius); display: grid; gap: 0.4rem; }
  & .la-exercise-tf-choices { display: flex; gap: 1rem; }
  & .la-exercise-tf-choices label { display: inline-flex; gap: 0.3rem; align-items: center; cursor: pointer; }
  & .la-exercise-fill { display: grid; gap: 0.75rem; }
  & .la-exercise-fill label { display: grid; gap: 0.25rem; font-weight: 600; font-size: 0.9rem; }
  & input[type=text], & textarea { width: 100%; border: 1px solid var(--color-subtle); border-radius: var(--radius); padding: 0.5rem 0.6rem; background: #fff; font-weight: 400; line-height: 1.7; }
  & textarea { min-height: 8rem; resize: vertical; }
  & .la-exercise-actions { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center; }
  & button { border: 1px solid var(--color-accent); background: var(--color-accent); color: #fff; padding: 0.55rem 1.2rem; border-radius: var(--radius); font-weight: 700; cursor: pointer; }
  & button:disabled { opacity: 0.5; cursor: not-allowed; }
  & button.secondary { background: var(--color-surface); color: var(--color-accent); }
  & .la-exercise-result { padding: 0.9rem 1rem; border-radius: var(--radius); font-weight: 700; }
  & .la-exercise-result small { display: block; font-weight: 400; color: var(--color-muted); margin-top: 0.25rem; }
  & .la-exercise-rubric { display: grid; gap: 0.75rem; }
  & .la-exercise-rubric-row { border-top: 1px solid var(--color-border); padding-top: 0.75rem; display: grid; gap: 0.35rem; }
  & .la-exercise-rubric-row:first-of-type { border-top: 0; padding-top: 0; }
  & .la-exercise-rubric-name { font-weight: 700; font-size: 0.9rem; }
  & .la-exercise-rubric-name small { font-weight: 400; color: var(--color-muted); margin-left: 0.4rem; }
  & .la-exercise-scale { display: flex; flex-wrap: wrap; gap: 0.5rem 1rem; font-size: 0.9rem; }
  & .la-exercise-scale label { display: inline-flex; gap: 0.3rem; align-items: center; cursor: pointer; }
  & .la-exercise-sample { border-left: 3px solid var(--color-border); padding-left: 0.75rem; font-size: 0.92rem; white-space: pre-wrap; }
  & .la-exercise-sample + .la-exercise-sample { margin-top: 0.75rem; }
  & details.la-exercise-explanation { border: 1px solid var(--color-border); border-radius: var(--radius); background: var(--color-surface); padding: 1rem; }
  & details.la-exercise-explanation > summary { cursor: pointer; font-weight: 700; }
  & details.la-exercise-explanation[open] > summary { margin-bottom: 1rem; }
  & .la-exercise-note { font-size: 0.8rem; color: var(--color-muted); }
`
)

export type RunnerProps = {
  exercise: Pick<
    Exercise,
    "id" | "gradingVersion" | "abilities" | "measures" | "task"
  >
  criteria: Record<string, { name: string; description: string }>
  /** サーバーで描画した解説（MDX） */
  explanation: ReactNode
}

const percent = (x: number) => `${Math.round(x * 100)}%`

export const ExerciseRunner: FC<RunnerProps> = ({
  exercise,
  criteria,
  explanation,
}) => {
  const [submitted, setSubmitted] = useState(false)
  const [result, setResult] = useState<ObjectiveResult | null>(null)
  const [selfScore, setSelfScore] = useState<number | null>(null)
  const task = exercise.task
  const isOpen =
    task.format === "short" ||
    task.format === "essay" ||
    task.format === "modeling"

  const save = (mode: "objective" | "self", score: number) =>
    recordAttempt({
      exerciseId: exercise.id,
      gradingVersion: exercise.gradingVersion,
      at: new Date().toISOString(),
      mode,
      score,
      abilities: [...exercise.abilities],
      measures: exercise.measures,
    })

  const reset = () => {
    setSubmitted(false)
    setResult(null)
    setSelfScore(null)
  }

  return (
    <div className={s.className}>
      <s.Style />
      {task.format === "choice" && (
        <ChoiceForm
          task={task}
          result={result}
          onSubmit={(selected) => {
            const r = gradeChoice(task, selected)
            setResult(r)
            setSubmitted(true)
            save("objective", r.score)
          }}
        />
      )}
      {task.format === "truefalse" && (
        <TrueFalseForm
          task={task}
          result={result}
          onSubmit={(answers) => {
            const r = gradeTrueFalse(task, answers)
            setResult(r)
            setSubmitted(true)
            save("objective", r.score)
          }}
        />
      )}
      {task.format === "fill" && (
        <FillForm
          task={task}
          result={result}
          onSubmit={(answers) => {
            const r = gradeFill(task, answers)
            setResult(r)
            setSubmitted(true)
            save("objective", r.score)
          }}
        />
      )}
      {isOpen && (
        <OpenForm
          task={task}
          criteria={criteria}
          submitted={submitted}
          selfScore={selfScore}
          onSubmit={() => setSubmitted(true)}
          onSelfGrade={(score) => {
            setSelfScore(score)
            save("self", score)
          }}
        />
      )}

      {result && (
        <div
          className={cx(
            s.part("result"),
            result.score === 1 ? s.part("ok") : s.part("ng")
          )}
          role="status"
        >
          {result.score === 1
            ? "正解"
            : `得点 ${percent(result.score)}（${result.correct.filter(Boolean).length}/${result.correct.length}）`}
          <small>
            自動採点（客観評価）として学習記録に保存した。解説で考え方を確認しよう。
          </small>
        </div>
      )}

      {submitted && (!isOpen || selfScore !== null) && (
        <Confidence exerciseId={exercise.id} />
      )}

      <details className={s.part("explanation")} open={submitted}>
        <summary>
          解説と考え方{submitted ? "" : "（解答後の確認を推奨）"}
        </summary>
        {explanation}
      </details>

      {submitted && (
        <div className={s.part("actions")}>
          <button type="button" className="secondary" onClick={reset}>
            もう一度解く
          </button>
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */

type Task<F extends Exercise["task"]["format"]> = Extract<
  Exercise["task"],
  { format: F }
>

const Mark: FC<{ ok: boolean }> = ({ ok }) => (
  <span className={cx(s.part("mark"), ok ? "ok" : "ng")}>
    {ok ? "○ 正しい" : "× 誤り"}
  </span>
)

const ChoiceForm: FC<{
  task: Task<"choice">
  result: ObjectiveResult | null
  onSubmit: (selected: string[]) => void
}> = ({ task, result, onSubmit }) => {
  const [selected, setSelected] = useState<string[]>([])
  const name = useId()
  const done = result !== null
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit(selected)
      }}
    >
      <fieldset disabled={done}>
        <legend>
          {task.multiple ? "当てはまるものをすべて選ぶ" : "一つ選ぶ"}
        </legend>
        <ul className={s.part("options")}>
          {task.choices.map((c, i) => {
            const isAnswer = task.answer.includes(c.id)
            const chosen = selected.includes(c.id)
            const state =
              done && (isAnswer || chosen) ? (isAnswer ? "ok" : "ng") : null
            return (
              <li key={c.id}>
                <label className={cx(s.part("option"), state && s.part(state))}>
                  <input
                    type={task.multiple ? "checkbox" : "radio"}
                    name={name}
                    value={c.id}
                    checked={chosen}
                    onChange={(e) =>
                      setSelected(
                        task.multiple
                          ? e.target.checked
                            ? [...selected, c.id]
                            : selected.filter((x) => x !== c.id)
                          : [c.id]
                      )
                    }
                  />
                  <span>
                    {String.fromCharCode(65 + i)}. {c.text}
                    {done && c.feedback && (isAnswer || chosen) && (
                      <span
                        className={s.part("feedback")}
                        style={{ display: "block" }}
                      >
                        {c.feedback}
                      </span>
                    )}
                  </span>
                </label>
              </li>
            )
          })}
        </ul>
      </fieldset>
      {!done && (
        <div className={s.part("actions")} style={{ marginTop: "1rem" }}>
          <button type="submit" disabled={selected.length === 0}>
            解答する
          </button>
        </div>
      )}
    </form>
  )
}

const TrueFalseForm: FC<{
  task: Task<"truefalse">
  result: ObjectiveResult | null
  onSubmit: (answers: (boolean | undefined)[]) => void
}> = ({ task, result, onSubmit }) => {
  const [answers, setAnswers] = useState<(boolean | undefined)[]>(
    task.statements.map(() => undefined)
  )
  const name = useId()
  const done = result !== null
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit(answers)
      }}
    >
      <fieldset disabled={done}>
        <legend>各文の正誤を判定する</legend>
        <div className={s.part("tf")}>
          {task.statements.map((st, i) => (
            <div
              key={st.text}
              className={cx(
                s.part("tf-row"),
                done && s.part(result.correct[i] ? "ok" : "ng")
              )}
            >
              <span>
                ({i + 1}) {st.text}
              </span>
              <div
                className={s.part("tf-choices")}
                role="radiogroup"
                aria-label={`(${i + 1}) の判定`}
              >
                {[true, false].map((v) => (
                  <label key={String(v)}>
                    <input
                      type="radio"
                      name={`${name}-${i}`}
                      checked={answers[i] === v}
                      onChange={() =>
                        setAnswers(answers.map((a, j) => (j === i ? v : a)))
                      }
                    />
                    {v ? "正しい" : "誤り"}
                  </label>
                ))}
              </div>
              {done && (
                <div>
                  <Mark ok={result.correct[i]} />
                  <span className={s.part("feedback")}>
                    {" "}
                    正答：{st.answer ? "正しい" : "誤り"}。{st.feedback}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </fieldset>
      {!done && (
        <div className={s.part("actions")} style={{ marginTop: "1rem" }}>
          <button type="submit" disabled={answers.some((a) => a === undefined)}>
            解答する
          </button>
        </div>
      )}
    </form>
  )
}

const FillForm: FC<{
  task: Task<"fill">
  result: ObjectiveResult | null
  onSubmit: (answers: Record<string, string>) => void
}> = ({ task, result, onSubmit }) => {
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const done = result !== null
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit(answers)
      }}
    >
      <fieldset disabled={done}>
        <legend>空欄に当てはまる語を入力する</legend>
        <div className={s.part("fill")}>
          {task.blanks.map((b, i) => (
            <div key={b.id}>
              <label>
                空欄 {b.id}
                {b.hint && (
                  <span className={s.part("note")}>（ヒント：{b.hint}）</span>
                )}
                <input
                  type="text"
                  value={answers[b.id] ?? ""}
                  onChange={(e) =>
                    setAnswers({ ...answers, [b.id]: e.target.value })
                  }
                  autoComplete="off"
                />
              </label>
              {done && (
                <div>
                  <Mark ok={result.correct[i]} />
                  <span className={s.part("feedback")}>
                    {" "}
                    正答例：{b.accept[0]}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </fieldset>
      {!done && (
        <div className={s.part("actions")} style={{ marginTop: "1rem" }}>
          <button type="submit">解答する</button>
        </div>
      )}
    </form>
  )
}

const SCALE = [
  { value: 0, label: "不十分" },
  { value: 1, label: "一部できた" },
  { value: 2, label: "できた" },
]

const OpenForm: FC<{
  task: Task<"short"> | Task<"essay"> | Task<"modeling">
  criteria: RunnerProps["criteria"]
  submitted: boolean
  selfScore: number | null
  onSubmit: () => void
  onSelfGrade: (score: number) => void
}> = ({ task, criteria, submitted, selfScore, onSubmit, onSelfGrade }) => {
  const fields =
    task.fields.length > 0 ? task.fields : [{ id: "answer", label: "解答" }]
  const [text, setText] = useState<Record<string, string>>({})
  const [ratings, setRatings] = useState<(number | undefined)[]>(
    task.rubric.map(() => undefined)
  )
  const name = useId()
  const filled = fields.some((f) => (text[f.id] ?? "").trim().length > 0)
  const length = fields.reduce((a, f) => a + (text[f.id] ?? "").length, 0)
  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          onSubmit()
        }}
      >
        <fieldset disabled={submitted}>
          <legend>
            {task.format === "modeling" ? "モデルを記述する" : "解答を書く"}
          </legend>
          <div className={s.part("fill")}>
            {fields.map((f) => (
              <label key={f.id}>
                {f.label}
                <textarea
                  value={text[f.id] ?? ""}
                  onChange={(e) => setText({ ...text, [f.id]: e.target.value })}
                  rows={task.format === "essay" ? 12 : 5}
                />
              </label>
            ))}
            <p className={s.part("note")}>
              {length}字。解答はこのブラウザの外には送信・保存されない。
            </p>
          </div>
        </fieldset>
        {!submitted && (
          <div className={s.part("actions")} style={{ marginTop: "1rem" }}>
            <button type="submit" disabled={!filled}>
              解答を確定して評価基準を見る
            </button>
          </div>
        )}
      </form>

      {submitted && (
        <fieldset disabled={selfScore !== null}>
          <legend>評価基準にもとづく自己評価</legend>
          <div className={s.part("rubric")}>
            <p className={s.part("note")}>
              記述問題には複数の妥当な解答がある。下の解答例は正解の一つではなく、比較の材料として使う。
            </p>
            {task.rubric.map((r, i) => (
              <div key={`${r.criterion}-${i}`} className={s.part("rubric-row")}>
                <span className={s.part("rubric-name")}>
                  {criteria[r.criterion]?.name ?? r.criterion}
                  <small>重み {r.weight}</small>
                </span>
                <span>{r.description}</span>
                <div
                  className={s.part("scale")}
                  role="radiogroup"
                  aria-label={criteria[r.criterion]?.name}
                >
                  {SCALE.map((sc) => (
                    <label key={sc.value}>
                      <input
                        type="radio"
                        name={`${name}-${i}`}
                        checked={ratings[i] === sc.value}
                        onChange={() =>
                          setRatings(
                            ratings.map((x, j) => (j === i ? sc.value : x))
                          )
                        }
                      />
                      {sc.label}
                    </label>
                  ))}
                </div>
              </div>
            ))}
            <details>
              <summary>解答例（{task.sampleAnswers.length}例）</summary>
              <div style={{ marginTop: "0.75rem" }}>
                {task.sampleAnswers.map((a) => (
                  <p key={a} className={s.part("sample")}>
                    {a}
                  </p>
                ))}
              </div>
            </details>
            {selfScore === null ? (
              <div className={s.part("actions")}>
                <button
                  type="button"
                  disabled={ratings.some((r) => r === undefined)}
                  onClick={() => onSelfGrade(gradeRubric(task.rubric, ratings))}
                >
                  自己評価を記録する
                </button>
              </div>
            ) : (
              <div className={cx(s.part("result"), s.part("ok"))} role="status">
                自己評価 {percent(selfScore)}
                <small>
                  自己評価として、自動採点とは区別して学習記録に保存した。
                </small>
              </div>
            )}
          </div>
        </fieldset>
      )}
    </>
  )
}

const Confidence: FC<{ exerciseId: string }> = ({ exerciseId }) => {
  const [value, setValue] = useState<number | null>(null)
  const name = useId()
  return (
    <fieldset>
      <legend>この問題の内容を理解できた自信は？</legend>
      <div className={s.part("scale")} role="radiogroup" aria-label="自信度">
        {[1, 2, 3, 4, 5].map((v) => (
          <label key={v}>
            <input
              type="radio"
              name={name}
              checked={value === v}
              onChange={() => {
                setValue(v)
                setConfidence(exerciseId, v)
              }}
            />
            {
              [
                "まったくない",
                "あまりない",
                "どちらとも",
                "まあまあある",
                "とてもある",
              ][v - 1]
            }
          </label>
        ))}
      </div>
      {value !== null && (
        <p className={s.part("note")} style={{ marginTop: "0.5rem" }}>
          自信度を記録した（本人の理解度の自己評価として、得点とは別に集計する）。
        </p>
      )}
    </fieldset>
  )
}
