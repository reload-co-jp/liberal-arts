import { describe, expect, it } from "vitest"
import {
  gradeChoice,
  gradeFill,
  gradeRubric,
  gradeTrueFalse,
  normalizeAnswer,
} from "@/lib/progress/grading"
import { summarize, type Attempt } from "@/lib/progress/store"

describe("grading", () => {
  it("選択問題は完全一致で正解", () => {
    const task = {
      format: "choice" as const,
      multiple: true,
      choices: [
        { id: "a", text: "A" },
        { id: "b", text: "B" },
        { id: "c", text: "C" },
      ],
      answer: ["a", "b"],
    }
    expect(gradeChoice(task, ["a", "b"]).score).toBe(1)
    expect(gradeChoice(task, ["a"]).score).toBe(0)
  })
  it("正誤問題は部分点", () => {
    const task = {
      format: "truefalse" as const,
      statements: [
        { text: "1", answer: true },
        { text: "2", answer: false },
      ],
    }
    expect(gradeTrueFalse(task, [true, true]).score).toBe(0.5)
  })
  it("穴埋めは表記ゆれを吸収する", () => {
    expect(normalizeAnswer(" サンプル ")).toBe(normalizeAnswer("さんぷる"))
    const task = {
      format: "fill" as const,
      blanks: [{ id: "A", accept: ["ABC"] }],
    }
    expect(gradeFill(task, { A: "ａｂｃ" }).score).toBe(1)
  })
  it("評価基準は重みつき", () => {
    expect(gradeRubric([{ weight: 2 }, { weight: 1 }], [2, 0])).toBeCloseTo(
      4 / 6
    )
  })
})

describe("summarize", () => {
  const base: Omit<Attempt, "at" | "score" | "gradingVersion"> = {
    exerciseId: "exr_0001",
    mode: "objective",
    abilities: ["critical"],
    measures: "knowledge",
  }
  it("同じ演習・同じ版は最新のみ、版が違えば別評価", () => {
    const [s] = summarize(
      [
        { ...base, gradingVersion: 1, at: "2026-01-01", score: 0 },
        { ...base, gradingVersion: 1, at: "2026-01-02", score: 1 },
        { ...base, gradingVersion: 2, at: "2026-01-03", score: 0 },
      ],
      ["critical"]
    )
    expect(s.objective).toEqual({ count: 2, mean: 0.5 })
    expect(s.self.count).toBe(0)
  })
})
