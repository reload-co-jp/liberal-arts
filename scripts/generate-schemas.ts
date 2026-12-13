/**
 * Zod スキーマから JSON Schema を生成する。`pnpm schema`
 * 生成物は schemas/ に置き、各 JSON ファイルの "$schema" から参照してエディタ補完に使う。
 * TypeScript の型と JSON Schema の整合は、同じ Zod 定義から生成することで保証する
 * （test で生成物が最新であることを確認する）。
 */
import fs from "node:fs"
import path from "node:path"
import { renderSchemas } from "../lib/content/json-schema"

const dir = path.join(process.cwd(), "schemas")
fs.mkdirSync(dir, { recursive: true })
for (const [name, text] of Object.entries(renderSchemas())) {
  fs.writeFileSync(path.join(dir, name), text)
  console.log(`wrote schemas/${name}`)
}
