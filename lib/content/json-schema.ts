import { z } from "zod"
import { CONTENT_DIRS, CONTENT_SCHEMAS, TAXONOMY_SCHEMAS } from "./schema"

/** ファイル名 → JSON Schema 文字列 */
export const renderSchemas = (): Record<string, string> => {
  const out: Record<string, string> = {}
  const render = (schema: z.ZodType) =>
    JSON.stringify(z.toJSONSchema(schema, { io: "input" }), null, 2) + "\n"
  for (const [type, schema] of Object.entries(CONTENT_SCHEMAS)) {
    out[`${CONTENT_DIRS[type as keyof typeof CONTENT_DIRS]}.schema.json`] =
      render(schema)
  }
  for (const [name, schema] of Object.entries(TAXONOMY_SCHEMAS)) {
    out[`${name}.schema.json`] = render(schema)
  }
  return out
}
