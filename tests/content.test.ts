import fs from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { checkMdxSyntax } from "@/lib/content/compile-check"
import { renderSchemas } from "@/lib/content/json-schema"
import {
  readContent,
  type Entry,
  type RawRepository,
} from "@/lib/content/loader"
import { scanMdx } from "@/lib/content/mdx-rules"
import { validateRepository } from "@/lib/content/validate"

const root = path.join(process.cwd(), "content")
const load = () => readContent(root)

/** 実コンテンツを複製し、一部を書き換えて検証エラーを確かめる */
const mutate = (fn: (repo: RawRepository) => void) => {
  const { repo } = load()
  const copy: RawRepository = structuredClone(repo)
  fn(copy)
  return validateRepository(copy).map((i) => i.message)
}
const find = (repo: RawRepository, id: string) =>
  repo.entries.find((e) => e.data.id === id) as Entry

describe("content/", () => {
  it("すべてのコンテンツが検証を通る", () => {
    const { repo, issues } = load()
    expect([...issues, ...validateRepository(repo)]).toEqual([])
  })

  it("すべての MDX がコンパイルできる", async () => {
    expect(await checkMdxSyntax(load().repo)).toEqual([])
  })

  it("MDX 構文エラーを検出する", async () => {
    const { repo } = load()
    const copy = structuredClone(repo)
    const target = copy.entries.find((e) => ".mdx" in e.mdx)!
    target.mdx[".mdx"] = "<Note>\n1. a\n   </Note>\n"
    expect((await checkMdxSyntax(copy)).length).toBeGreaterThan(0)
  })

  it("schemas/ が Zod 定義から生成された最新の状態である（pnpm schema）", () => {
    for (const [name, text] of Object.entries(renderSchemas())) {
      expect(
        fs.readFileSync(path.join(process.cwd(), "schemas", name), "utf8")
      ).toBe(text)
    }
  })
})

describe("validateRepository", () => {
  it("存在しない参照を検出する", () => {
    const msgs = mutate((r) => {
      ;(find(r, "lec_0001").data as { terms: string[] }).terms.push("dic_9999")
    })
    expect(
      msgs.some((m) => m.includes("dic_9999") && m.includes("存在しない"))
    ).toBe(true)
  })

  it("本文中の存在しない用語参照を検出する", () => {
    const msgs = mutate((r) => {
      find(r, "lec_0001").mdx[".mdx"] += '\n<Term id="dic_9999">x</Term>\n'
    })
    expect(msgs.some((m) => m.includes("本文") && m.includes("dic_9999"))).toBe(
      true
    )
  })

  it("公開コンテンツから下書きへの参照を検出する", () => {
    const msgs = mutate((r) => {
      find(r, "dic_0003").data.status = "draft"
    })
    expect(msgs.some((m) => m.includes("非公開の dic_0003"))).toBe(true)
  })

  it("ID の重複を検出する", () => {
    const msgs = mutate((r) => {
      find(r, "dic_0002").data.id = "dic_0001"
    })
    expect(msgs.some((m) => m.includes("重複"))).toBe(true)
  })

  it("種別違いの参照を検出する", () => {
    const msgs = mutate((r) => {
      ;(find(r, "lec_0001").data as { related: unknown[] }).related.push({
        id: "res_0001",
        kind: "see-also",
      })
    })
    expect(msgs.some((m) => m.includes("参照できない種別"))).toBe(true)
  })

  it("未定義の能力・評価観点を検出する", () => {
    const msgs = mutate((r) => {
      ;(find(r, "exr_0001").data as { abilities: string[] }).abilities.push(
        "telepathy"
      )
    })
    expect(msgs.some((m) => m.includes("未定義の能力"))).toBe(true)
  })

  it("選択肢にない正答を検出する", () => {
    const msgs = mutate((r) => {
      ;(
        find(r, "exr_0001").data as { task: { answer: string[] } }
      ).task.answer = ["z"]
    })
    expect(msgs.some((m) => m.includes("正答 z"))).toBe(true)
  })

  it("学問分野の循環を検出する", () => {
    const msgs = mutate((r) => {
      ;(find(r, "dsc_0004").data as { parent?: string }).parent = "dsc_0007"
    })
    expect(msgs.some((m) => m.includes("循環"))).toBe(true)
  })

  it("MDX の import と未定義コンポーネントを拒否する", () => {
    const msgs = mutate((r) => {
      find(r, "lec_0001").mdx[".mdx"] = 'import x from "y"\n\n<Widget />\n'
    })
    expect(msgs.some((m) => m.includes("import/export"))).toBe(true)
    expect(msgs.some((m) => m.includes("<Widget>"))).toBe(true)
  })
})

describe("scanMdx", () => {
  it("コードブロック内の記法は無視する", () => {
    const scan = scanMdx(
      '```\n<Term id="dic_1" />\n```\n<Ref id="lec_0001">a</Ref>'
    )
    expect(scan.refs.map((r) => r.id)).toEqual(["lec_0001"])
  })
  it("エスケープした波括弧は式とみなさない", () => {
    expect(scanMdx("集合 \\{1, 2\\}").expressions).toEqual([])
    expect(scanMdx("値は {1 + 1}").expressions).toHaveLength(1)
  })
})
