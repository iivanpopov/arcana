import { expect, it } from "bun:test"
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

import { openGuides } from "@iivanpopov/guidance"
import { compile } from "svelte/compiler"

import * as arcana from "../index.ts"
import { buildGuides, renderBook } from "./guides.ts"
import { createSignature } from "./signature.ts"

const names = Object.keys(arcana)
const data = buildGuides(".", names)
const docs = openGuides(data, { command: "arcana docs" })
const book = renderBook(data.guides)

it("Should find every public export by name and link it in the handbook", () => {
  for (const name of names) {
    const [{ id }] = docs.search(name)
    expect(docs.retrieve(id)).toStartWith(`# ${name}\n`)
    expect(book).toContain(`[${name}](#${name.toLowerCase()})`)
    expect(book).toContain(`\n### ${name}\n`)
  }
})

it("Should render cross-links for each format", () => {
  expect(docs.retrieve("hasTouch")).toContain("arcana docs retrieve isMobile")
  expect(book).toContain("For phone identification, see [isMobile](#ismobile).")
  expect(book).not.toContain("GUIDE_REF")
})

it("Should keep headings inside fenced examples intact", () => {
  const example = "```sh\n# Install\npnpm add @iivanpopov/arcana\n```"
  const guide = { id: "demo", category: "browser", body: `# demo\n\n## Example\n\n${example}` }
  expect(renderBook([guide])).toContain(`#### Example\n\n${example}`)
})

it("Should discover categories from guide metadata without a registry", () => {
  const root = mkdtempSync(join(tmpdir(), "arcana-"))
  try {
    const dir = join(root, "src/helpers/demo")
    mkdirSync(dir, { recursive: true })
    writeFileSync(
      join(dir, "guide.md"),
      "---\nname: demo\ncategory: new-group\ndescription: Demo.\n---\n# demo\n\nExample.",
    )
    const catalog = buildGuides(root, ["demo"])
    expect(openGuides(catalog).categories()).toEqual({ "new-group": 1 })
    expect(renderBook(catalog.guides)).toContain("## New group")
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

it("Should expand signatures in the CLI and handbook for every public export", () => {
  for (const { id } of data.guides) {
    const markdown = docs.retrieve(id)
    const title = markdown.split("\n", 1)[0].slice(2)
    const signature = `declare function ${title}`
    expect(markdown).toContain(signature)
    expect(book).toContain(signature)
  }
  expect(book).not.toContain("{{ SIGNATURE(")
})

it("Should include referenced types and JSDoc in generated signatures", () => {
  const signature = createSignature(".")
  const field = signature(["createField"])
  expect(field).toContain("CreateField<")
  expect(field).toContain("type FieldOptions<")
  expect(field).toContain("interface CreateField<")
  expect(field).toContain("type FieldValidationResult<")
  expect(field).toContain("type FieldValidateEvent")
  expect(field).toContain("/** Initial validation trigger")
  expect(field).not.toContain("interface StandardSchema<")
  expect(field).not.toContain("StandardSchemaIssue")
  expect(field).not.toContain("interface Focusable")
  expect(field).toContain("Element extends { focus: (options?: FocusOptions) => void }")
  const debounce = signature(["createDebounce"])
  expect(debounce).toContain("CreateDebounce<Args>")
  expect(debounce).toContain("interface CreateDebounce<")
  expect(debounce).toContain("/** Schedules a call")
  expect(signature(["hasTouch"])).toContain("hasTouch(): boolean")
  expect(() => signature(["Field"])).toThrow("Unknown callable export")
})

it("Should reject undocumented exports", () => {
  expect(() => buildGuides(".", [...names, "createMissing"])).toThrow(
    "Missing guides for createMissing",
  )
})

for (const { id } of data.guides) {
  const examples = docs.retrieve(id).matchAll(/^```svelte\n([\s\S]*?)^```$/gm)
  for (const [index, [, source]] of [...examples].entries()) {
    it(`Should compile ${id} Svelte example ${index + 1} for client and server`, () => {
      for (const generate of ["client", "server"] as const) {
        const result = compile(source, { filename: `${id}.svelte`, generate })
        expect(result.warnings).toEqual([])
      }
    })
  }
}
