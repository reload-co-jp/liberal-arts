import type { ExerciseFormat, RelationKind } from "./schema"

export const FORMAT_LABELS: Record<ExerciseFormat, string> = {
  choice: "選択問題",
  truefalse: "正誤問題",
  fill: "穴埋め問題",
  short: "短文記述",
  essay: "論述・考察",
  modeling: "モデル化課題",
}

export const RELATION_LABELS: Record<RelationKind, string> = {
  "see-also": "関連",
  prerequisite: "前提",
  application: "応用",
  example: "具体例",
  contrast: "対比",
  background: "背景",
}
