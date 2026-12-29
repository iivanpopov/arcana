import { chmodSync, readFileSync, rmSync, writeFileSync } from "node:fs"

import { $ } from "bun"

import { buildGuides, renderBook } from "../src/cli/guides.ts"
import { buildSources } from "../src/cli/sources.ts"
import * as arcana from "../src/index.ts"

if (!Bun.argv.includes("--cli-only")) {
  rmSync("dist", { recursive: true, force: true })
  await $`tsc -p tsconfig.build.json`
}

const outfile = "./dist/cli.js"
const exportNames = Object.keys(arcana)
const data = buildGuides(".", exportNames)
const sources = buildSources(".", exportNames)
const result = await Bun.build({
  entrypoints: ["./src/cli/index.ts"],
  define: {
    ARCANA_GUIDES: JSON.stringify(data),
    ARCANA_SOURCES: JSON.stringify(sources),
  },
  target: "node",
  format: "esm",
  naming: "cli.js",
  outdir: "./dist",
  minify: true,
})

if (!result.success) {
  for (const log of result.logs) {
    console.error(log)
  }
  process.exit(1)
}

chmodSync(outfile, 0o755)
writeFileSync("./dist/guide.md", renderBook(data.guides))

const notices = [
  "@iivanpopov/guidance/NOTICE",
  "@iivanpopov/guidance/LICENSE",
  "citty/LICENSE",
].map((file) => `${file}\n\n${readFileSync(`node_modules/${file}`, "utf8")}`)
writeFileSync("./dist/THIRD_PARTY_NOTICES.txt", notices.join("\n"))
