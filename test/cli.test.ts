import { expect, it } from "bun:test"
import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"
import path from "node:path"

const cliPath = path.resolve("dist/cli.js")
const runCli = (...args: string[]) =>
  execFileSync(process.execPath, [cliPath, ...args], { encoding: "utf8" }).trim()

it("Should list categories and guides from the built CLI", () => {
  expect(JSON.parse(runCli("docs", "list", "--categories"))).toStrictEqual({
    browser: 2,
    state: 1,
    utilities: 2,
  })
  expect(JSON.parse(runCli("docs", "list", "-c", "browser"))).toStrictEqual([
    { id: "hasTouch", description: "Check whether a device supports touch input with hasTouch()." },
    {
      id: "isMobile",
      description: "Estimate whether a browser identifies as a phone with isMobile().",
    },
  ])
})

it("Should search and retrieve guides from the built CLI", () => {
  const results = JSON.parse(runCli("docs", "search", "delay search results")) as Array<{
    id: string
  }>
  expect(results[0]?.id).toBe("createDebounced")
  const guide = runCli("docs", "retrieve", "createField")
  expect(guide).toStartWith("# createField\n")
  expect(guide).not.toContain("{{ SIGNATURE(")
  expect(guide).not.toContain("GUIDE_REF")
})

it("Should list and print copy-ready sources from the built CLI", () => {
  expect(JSON.parse(runCli("source"))).toStrictEqual([
    { id: "hasTouch", file: "hasTouch.ts" },
    { id: "isMobile", file: "isMobile.ts" },
    { id: "createDebounce", file: "createDebounce.svelte.ts" },
    { id: "createDebounced", file: "createDebounced.svelte.ts" },
    { id: "createField", file: "createField.svelte.ts" },
  ])
  const code = runCli("source", "createField")
  expect(code).toStartWith("// file: createField.svelte.ts\n")
  expect(code).toContain("export const createField")
})

it("Should ship a rendered handbook without unexpanded macros", () => {
  const handbook = readFileSync(path.resolve("dist/guide.md"), "utf8")
  expect(handbook).toContain("### createField")
  expect(handbook).not.toContain("{{ SIGNATURE(")
  expect(handbook).not.toContain("GUIDE_REF")
})
