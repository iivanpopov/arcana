import { expect, it } from "bun:test"
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

import { createSignature } from "./signature.ts"

it("Should emit a plain declaration for helpers returning primitives", () => {
  const signature = createSignature(".")
  expect(signature(["hasTouch"])).toBe("```ts\ndeclare function hasTouch(): boolean\n```")
})

it("Should include referenced types and JSDoc while omitting @ignore types", () => {
  const signature = createSignature(".")
  const debounce = signature(["createDebounce"])
  expect(debounce).toContain("CreateDebounce<Args>")
  expect(debounce).toContain("interface CreateDebounce<")
  expect(debounce).toContain("/** Schedules a call")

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
})

it("Should include inherited interfaces from extends clauses", () => {
  const root = mkdtempSync(join(tmpdir(), "arcana-signature-"))
  try {
    mkdirSync(join(root, "src"), { recursive: true })
    writeFileSync(
      join(root, "src/index.ts"),
      [
        "export interface BaseState {",
        "  /** Active flag. */",
        "  readonly active: boolean",
        "}",
        "export interface ChildState extends BaseState {",
        "  count: number",
        "}",
        "export const createChild = (): ChildState => ({ active: false, count: 0 })",
      ].join("\n"),
    )
    const output = createSignature(root)(["createChild"])
    expect(output).toContain("interface ChildState extends BaseState")
    expect(output).toContain("interface BaseState")
    expect(output).toContain("/** Active flag. */")
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

it("Should reject invalid argument counts and unknown exports", () => {
  const signature = createSignature(".")
  expect(() => signature([])).toThrow("SIGNATURE expects one public export name")
  expect(() => signature(["hasTouch", "isMobile"])).toThrow(
    "SIGNATURE expects one public export name",
  )
  expect(() => signature(["Field"])).toThrow('Unknown callable export "Field"')
})
