/**
 * コンテンツのスキーマ定義。
 *
 * - Zod スキーマが唯一の定義元。TypeScript の型は z.infer で、
 *   JSON Schema（schemas/*.schema.json）は scripts/generate-schemas.ts で生成する。
 * - 各スキーマは「1ファイル単位」の構造検証のみを担う。
 *   参照先の存在や公開状態など、ファイルをまたぐ検証は validate.ts が担う。
 */
import { z } from "zod"

/* ------------------------------------------------------------------ */
/* 共通                                                                */
/* ------------------------------------------------------------------ */

export const CONTENT_TYPES = [
  "discipline",
  "lecture",
  "dictionary",
  "exercise",
  "course",
  "topic",
  "resource",
] as const
export type ContentType = (typeof CONTENT_TYPES)[number]

/** コンテンツ種別ごとの ID 接頭辞。ID は `接頭辞_4桁数字` で固定し、slug（URL・ファイル名）と分離する。 */
export const ID_PREFIX = {
  discipline: "dsc",
  lecture: "lec",
  dictionary: "dic",
  exercise: "exr",
  course: "crs",
  topic: "top",
  resource: "res",
} as const satisfies Record<ContentType, string>

const ID_PATTERN = /^(dsc|lec|dic|exr|crs|top|res)_[0-9]{4}$/

export const typeOfId = (id: string): ContentType | undefined => {
  const prefix = id.split("_")[0]
  return CONTENT_TYPES.find((t) => ID_PREFIX[t] === prefix)
}

const idOf = (type: ContentType) =>
  z
    .string()
    .regex(
      new RegExp(`^${ID_PREFIX[type]}_[0-9]{4}$`),
      `${type} の ID は ${ID_PREFIX[type]}_0000 形式で指定する`
    )

export const DisciplineId = idOf("discipline")
export const LectureId = idOf("lecture")
export const DictionaryId = idOf("dictionary")
export const ExerciseId = idOf("exercise")
export const CourseId = idOf("course")
export const TopicId = idOf("topic")
export const ResourceId = idOf("resource")
export const AnyId = z.string().regex(ID_PATTERN, "不正なコンテンツ ID")

export const Slug = z
  .string()
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "slug は半角英小文字・数字・ハイフンのみ"
  )

/** 分類（能力・評価観点・領域）の ID。存在確認は validate.ts で taxonomy と照合する。 */
const TaxonomyKey = z.string().regex(/^[a-z][a-z0-9-]*$/)

export const IsoDate = z.iso.date()
export const Status = z.enum(["draft", "review", "published"])
export type Status = z.infer<typeof Status>

export const Level = z.int().min(1).max(5)

const HistoryEntry = z.strictObject({
  date: IsoDate,
  summary: z.string().min(1),
})

/** 関連づけの種類。関係は双方向に解決される（validate/repository で逆参照を計算）。 */
export const RelationKind = z.enum([
  "see-also",
  "prerequisite",
  "application",
  "example",
  "contrast",
  "background",
])
export type RelationKind = z.infer<typeof RelationKind>

const Related = z
  .array(
    z.strictObject({
      id: AnyId,
      kind: RelationKind,
      note: z.string().optional(),
    })
  )
  .default([])

const ids = <T extends z.ZodType>(schema: T) => z.array(schema).default([])

const base = {
  $schema: z.string().optional(),
  slug: Slug,
  title: z.string().min(1),
  description: z
    .string()
    .min(1)
    .max(160, "description は検索結果表示用に160字以内"),
  status: Status,
  createdAt: IsoDate,
  updatedAt: IsoDate,
  history: z.array(HistoryEntry).default([]),
  related: Related,
}

/* ------------------------------------------------------------------ */
/* 分類（taxonomy）                                                     */
/* ------------------------------------------------------------------ */

const taxonomyFile = <T extends z.ZodType>(item: T) =>
  z.strictObject({
    $schema: z.string().optional(),
    items: z.array(item).min(1),
  })

export const AbilitiesFile = taxonomyFile(
  z.strictObject({
    id: TaxonomyKey,
    name: z.string().min(1),
    short: z.string().min(1),
    description: z.string().min(1),
  })
)
export const LevelsFile = taxonomyFile(
  z.strictObject({
    id: Level,
    name: z.string().min(1),
    description: z.string().min(1),
  })
)
export const AreasFile = taxonomyFile(
  z.strictObject({
    id: TaxonomyKey,
    name: z.string().min(1),
    order: z.int(),
  })
)
export const CriteriaFile = taxonomyFile(
  z.strictObject({
    id: TaxonomyKey,
    name: z.string().min(1),
    description: z.string().min(1),
  })
)

/* ------------------------------------------------------------------ */
/* Discipline                                                          */
/* ------------------------------------------------------------------ */

export const Discipline = z.strictObject({
  ...base,
  id: DisciplineId,
  area: TaxonomyKey,
  /** 上位分野。階層は親参照で表現し、分野横断は related で表現する。 */
  parent: DisciplineId.optional(),
  order: z.int().default(0),
  overview: z.string().min(1),
})

/* ------------------------------------------------------------------ */
/* Lecture                                                             */
/* ------------------------------------------------------------------ */

export const Lecture = z.strictObject({
  ...base,
  id: LectureId,
  disciplines: z.array(DisciplineId).min(1),
  level: Level,
  abilities: z.array(TaxonomyKey).min(1),
  /** 学習目的（なぜ学ぶか） */
  objectives: z.array(z.string().min(1)).min(1),
  /** 到達目標（何ができるようになるか） */
  outcomes: z.array(z.string().min(1)).min(1),
  prerequisites: ids(LectureId),
  /** 本文中の <Term> に加えて関連づける用語 */
  terms: ids(DictionaryId),
  exercises: ids(ExerciseId),
  resources: ids(ResourceId),
})

/* ------------------------------------------------------------------ */
/* Dictionary                                                          */
/* ------------------------------------------------------------------ */

export const DictionaryEntry = z.strictObject({
  ...base,
  id: DictionaryId,
  /** 読み（ひらがな）。索引の並び順に使う */
  reading: z.string().regex(/^[ぁ-んー・]+$/, "reading はひらがなで指定する"),
  english: z.string().optional(),
  disciplines: z.array(DisciplineId).min(1),
  level: Level,
  /** 短い定義。詳細解説は MDX 本文に書く */
  definition: z.string().min(1).max(200),
  similar: ids(DictionaryId),
  opposite: ids(DictionaryId),
  broader: ids(DictionaryId),
  narrower: ids(DictionaryId),
  resources: ids(ResourceId),
})

/* ------------------------------------------------------------------ */
/* Exercise                                                            */
/* ------------------------------------------------------------------ */

const RubricItem = z.strictObject({
  criterion: TaxonomyKey,
  description: z.string().min(1),
  weight: z.int().min(1).max(5).default(1),
})

const ChoiceTask = z.strictObject({
  format: z.literal("choice"),
  multiple: z.boolean().default(false),
  choices: z
    .array(
      z.strictObject({
        id: z.string().regex(/^[a-z0-9]+$/),
        text: z.string().min(1),
        feedback: z.string().optional(),
      })
    )
    .min(2),
  answer: z.array(z.string()).min(1),
})

const TrueFalseTask = z.strictObject({
  format: z.literal("truefalse"),
  statements: z
    .array(
      z.strictObject({
        text: z.string().min(1),
        answer: z.boolean(),
        feedback: z.string().optional(),
      })
    )
    .min(1),
})

const FillTask = z.strictObject({
  format: z.literal("fill"),
  blanks: z
    .array(
      z.strictObject({
        id: z.string().regex(/^[A-Z]$/, "空欄 ID は A〜Z の1文字"),
        /** 正答として受け付ける表記（前後空白・全角半角は採点時に正規化） */
        accept: z.array(z.string().min(1)).min(1),
        hint: z.string().optional(),
      })
    )
    .min(1),
})

const openTask = <F extends "short" | "essay" | "modeling">(format: F) =>
  z.strictObject({
    format: z.literal(format),
    rubric: z.array(RubricItem).min(1),
    /** 複数の妥当な解答例を示す */
    sampleAnswers: z.array(z.string().min(1)).min(1),
    /** 回答欄の構成（モデル化課題では前提・変数・制約など） */
    fields: z
      .array(z.strictObject({ id: TaxonomyKey, label: z.string().min(1) }))
      .default([]),
  })

export const ExerciseTask = z.discriminatedUnion("format", [
  ChoiceTask,
  TrueFalseTask,
  FillTask,
  openTask("short"),
  openTask("essay"),
  openTask("modeling"),
])
export type ExerciseFormat = z.infer<typeof ExerciseTask>["format"]

export const Exercise = z.strictObject({
  ...base,
  id: ExerciseId,
  disciplines: z.array(DisciplineId).min(1),
  level: Level,
  /** 評価対象となる能力 */
  abilities: z.array(TaxonomyKey).min(1),
  /** 知識理解（knowledge）か応用能力（application）か */
  measures: z.enum(["knowledge", "application"]),
  /** 問題の目的 */
  purpose: z.string().min(1),
  /** 前提条件 */
  premises: z.array(z.string().min(1)).default([]),
  /**
   * 採点・評価基準の版。正答や評価基準を変えたら必ず上げる。
   * 学習記録は版ごとに保存されるため、過去の評価結果に影響しない。
   */
  gradingVersion: z.int().min(1),
  task: ExerciseTask,
  resources: ids(ResourceId),
})

/* ------------------------------------------------------------------ */
/* Course                                                              */
/* ------------------------------------------------------------------ */

export const Course = z.strictObject({
  ...base,
  id: CourseId,
  level: Level,
  abilities: z.array(TaxonomyKey).min(1),
  audience: z.string().min(1),
  outcomes: z.array(z.string().min(1)).min(1),
  sections: z
    .array(
      z.strictObject({
        title: z.string().min(1),
        description: z.string().optional(),
        items: z
          .array(z.strictObject({ ref: AnyId, note: z.string().optional() }))
          .min(1),
      })
    )
    .min(1),
})

/* ------------------------------------------------------------------ */
/* Topic                                                               */
/* ------------------------------------------------------------------ */

export const Topic = z.strictObject({
  ...base,
  id: TopicId,
  disciplines: z
    .array(DisciplineId)
    .min(2, "横断テーマは2分野以上に関連づける"),
  level: Level,
  abilities: z.array(TaxonomyKey).min(1),
  /** テーマを貫く問い */
  questions: z.array(z.string().min(1)).min(1),
  lectures: ids(LectureId),
  terms: ids(DictionaryId),
  exercises: ids(ExerciseId),
  resources: ids(ResourceId),
})

/* ------------------------------------------------------------------ */
/* Resource                                                            */
/* ------------------------------------------------------------------ */

export const Resource = z.strictObject({
  $schema: z.string().optional(),
  id: ResourceId,
  slug: Slug,
  status: Status,
  kind: z.enum(["book", "article", "chapter", "web", "primary", "dataset"]),
  /** 一次資料か二次資料か */
  source: z.enum(["primary", "secondary"]),
  title: z.string().min(1),
  authors: z.array(z.string().min(1)).min(1),
  year: z.int(),
  publisher: z.string().optional(),
  journal: z.string().optional(),
  url: z.url().optional(),
  doi: z.string().optional(),
  isbn: z.string().optional(),
  /** 邦訳など */
  translations: z
    .array(
      z.strictObject({
        title: z.string().min(1),
        translators: z.array(z.string()).default([]),
        publisher: z.string().optional(),
        year: z.int().optional(),
      })
    )
    .default([]),
  note: z.string().optional(),
})

/* ------------------------------------------------------------------ */
/* 種別ごとの対応表                                                     */
/* ------------------------------------------------------------------ */

export const CONTENT_SCHEMAS = {
  discipline: Discipline,
  lecture: Lecture,
  dictionary: DictionaryEntry,
  exercise: Exercise,
  course: Course,
  topic: Topic,
  resource: Resource,
} as const satisfies Record<ContentType, z.ZodType>

export const TAXONOMY_SCHEMAS = {
  abilities: AbilitiesFile,
  levels: LevelsFile,
  areas: AreasFile,
  criteria: CriteriaFile,
} as const

/** コンテンツ種別ごとのディレクトリ名（content/ 配下）と URL パス */
export const CONTENT_DIRS = {
  discipline: "disciplines",
  lecture: "lectures",
  dictionary: "dictionary",
  exercise: "exercises",
  course: "courses",
  topic: "topics",
  resource: "resources",
} as const satisfies Record<ContentType, string>

/** 種別ごとに必要な MDX ファイル（slug からの接尾辞）。空配列は MDX を持たない種別。 */
export const MDX_FILES: Record<ContentType, readonly string[]> = {
  discipline: [],
  lecture: [".mdx"],
  dictionary: [".mdx"],
  exercise: [".mdx", ".explanation.mdx"],
  course: [],
  topic: [".mdx"],
  resource: [],
}

export const CONTENT_LABELS: Record<ContentType, string> = {
  discipline: "学問分野",
  lecture: "講義",
  dictionary: "辞典",
  exercise: "演習",
  course: "コース",
  topic: "横断テーマ",
  resource: "参考文献",
}

export type Discipline = z.infer<typeof Discipline>
export type Lecture = z.infer<typeof Lecture>
export type DictionaryEntry = z.infer<typeof DictionaryEntry>
export type Exercise = z.infer<typeof Exercise>
export type ExerciseTask = z.infer<typeof ExerciseTask>
export type Course = z.infer<typeof Course>
export type Topic = z.infer<typeof Topic>
export type Resource = z.infer<typeof Resource>
export type Ability = z.infer<typeof AbilitiesFile>["items"][number]
export type LevelInfo = z.infer<typeof LevelsFile>["items"][number]
export type Area = z.infer<typeof AreasFile>["items"][number]
export type Criterion = z.infer<typeof CriteriaFile>["items"][number]

export type ContentByType = {
  discipline: Discipline
  lecture: Lecture
  dictionary: DictionaryEntry
  exercise: Exercise
  course: Course
  topic: Topic
  resource: Resource
}
export type AnyContent = ContentByType[ContentType]
