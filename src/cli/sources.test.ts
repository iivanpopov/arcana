import { expect, it } from "bun:test"
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

import * as arcana from "../index.ts"
import { buildSources, getSource, listSources } from "./sources.ts"

const names = Object.keys(arcana)
const sources = buildSources(".", names)

it("Should include every public export with its filename header", () => {
  expect(JSON.parse(listSources(sources))).toEqual(
    expect.arrayContaining(
      names.map((id) => ({
        id,
        file: id.startsWith("create") ? `${id}.svelte.ts` : `${id}.ts`,
      })),
    ),
  )
  for (const name of names) {
    const code = getSource(sources, name)
    expect(code).toStartWith(`// file: ${name}`)
    expect(code).not.toMatch(/from\s+["']\./)
  }
})

it("Should reject unknown source IDs", () => {
  expect(() => getSource(sources, "missing")).toThrow('Unknown source "missing"')
})

it("Should rewrite imports of other public exports to the package specifier", () => {
  const root = mkdtempSync(join(tmpdir(), "arcana-source-"))
  try {
    const debouncedDir = join(root, "src/spells/createDebounced")
    const searchDir = join(root, "src/spells/createSearch")
    mkdirSync(debouncedDir, { recursive: true })
    mkdirSync(searchDir, { recursive: true })
    writeFileSync(join(debouncedDir, "guide.md"), "")
    writeFileSync(
      join(debouncedDir, "createDebounced.svelte.ts"),
      "export const createDebounced = () => {}\n",
    )
    writeFileSync(join(searchDir, "guide.md"), "")
    writeFileSync(
      join(searchDir, "createSearch.svelte.ts"),
      'import { createDebounced } from "../createDebounced/createDebounced.svelte.ts"\nexport const createSearch = () => createDebounced()\n',
    )

    const built = buildSources(root, ["createDebounced", "createSearch"])
    const search = getSource(built, "createSearch")
    expect(search).toStartWith(
      '// file: createSearch.svelte.ts\n// uses: createDebounced (import from "@iivanpopov/arcana" or run `arcana source createDebounced`)\n',
    )
    expect(search).toContain('import { createDebounced } from "@iivanpopov/arcana"')
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

it("Should reject private local imports and missing source files", () => {
  const root = mkdtempSync(join(tmpdir(), "arcana-source-"))
  try {
    const dir = join(root, "src/helpers/demo")
    mkdirSync(dir, { recursive: true })
    writeFileSync(join(dir, "guide.md"), "")
    expect(() => buildSources(root, ["demo"])).toThrow('Missing source file for "demo"')

    writeFileSync(join(dir, "demo.ts"), 'import { helper } from "./private.ts"\n')
    expect(() => buildSources(root, ["demo"])).toThrow("Private local import")
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
