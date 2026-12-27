import { chmodSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"

import { catalog } from "@iivanpopov/guidance"

const outfile = "./dist/cli.js"

const files = {
  [path.resolve("./cli/guides-data.js")]: `export default ${JSON.stringify(catalog("./guides"))}\n`,
}

const result = await Bun.build({
  entrypoints: ["./cli/arcana.mjs"],
  files,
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

const content = readFileSync(outfile, "utf8")
if (!content.startsWith("#!")) {
  writeFileSync(outfile, `#!/usr/bin/env node\n${content}`)
}
chmodSync(outfile, 0o755)
