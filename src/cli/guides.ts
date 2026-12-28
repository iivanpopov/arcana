import { readFileSync } from "node:fs"
import path from "node:path"

import type { Catalog, GuideSource } from "@iivanpopov/guidance"
import { catalog } from "@iivanpopov/guidance"

import { createSignature } from "./signature.ts"

type Guide = Pick<Catalog["guides"][number], "id" | "category" | "body">

// Leave examples intact when converting Markdown links and headings.
const mapProse = (markdown: string, transform: (prose: string) => string) =>
  markdown
    .split(/(^```[^\n]*\n[\s\S]*?^```[ \t]*$|^~~~[^\n]*\n[\s\S]*?^~~~[ \t]*$|`+[^`\n]*`+)/gm)
    .map((part, index) => (index % 2 === 0 ? transform(part) : part))
    .join("")

const guideTitle = ({ body, id }: Guide) => {
  const title = /^# (\w+)(?:\n|$)/.exec(body)?.[1]
  if (!title) throw new Error(`Expected a public export as the title of ${id}`)
  return title
}

export const buildGuides = (root: string, exportNames: string[]) => {
  const undocumented = new Set(exportNames)
  const files = new Bun.Glob("src/**/guide.md").scanSync({
    cwd: root,
    absolute: true,
  })
  const sourcesByPath = new Map(
    [...files].toSorted().map((file) => [file, path.basename(path.dirname(file))]),
  )

  const sources: GuideSource[] = []
  for (const [file, id] of sourcesByPath) {
    const markdown = readFileSync(file, "utf8").replaceAll("\r\n", "\n")
    const header = /^---\n([\s\S]*?)\n---\n/.exec(markdown)
    if (!header) throw new Error(`Missing frontmatter in ${file}`)
    const category = (Bun.YAML.parse(header[1]) as { category?: unknown } | null)?.category
    if (typeof category !== "string") throw new TypeError(`Missing category in ${file}`)

    // Keep source links clickable on GitHub. Guidance validates the targets for the CLI.
    const linked = mapProse(markdown, (prose) =>
      prose.replaceAll(/\[[^\]\n]+\]\((\.{1,2}\/[^)\n]*guide\.md)\)/g, (_, href) => {
        const target = path.resolve(path.dirname(file), href)
        if (!sourcesByPath.has(target)) throw new Error(`Unknown guide "${href}" in ${file}`)
        return `{{ GUIDE_REF("${sourcesByPath.get(target)}") }}`
      }),
    )
    sources.push({ id, category, markdown: linked })
  }

  const data = catalog(sources, { macros: { SIGNATURE: createSignature(root) } })
  for (const guide of data.guides) {
    if (!undocumented.delete(guideTitle(guide))) {
      throw new Error(`Expected a unique public export as the title of ${guide.id}`)
    }
  }
  if (undocumented.size > 0) throw new Error(`Missing guides for ${[...undocumented].join(", ")}`)
  return data
}

export const renderBook = (guides: Guide[]) => {
  const titles = new Map(guides.map((guide) => [guide.id, guideTitle(guide)]))
  const link = (id: string) => {
    const title = titles.get(id)
    if (!title) throw new Error(`Unknown guide "${id}"`)
    return `[${title}](#${title.toLowerCase()})`
  }
  const contents = ["# Arcana", "", "Reactive spells and helper functions for Svelte 5.", ""]
  const sections = []
  const groups = Map.groupBy(guides, (guide) => guide.category)
  for (const category of [...groups.keys()].toSorted()) {
    const title = category[0].toUpperCase() + category.slice(1).replaceAll("-", " ")
    contents.push(`- [${title}](#${category})`)
    sections.push(`## ${title}`)
    for (const { id, body } of groups.get(category) ?? []) {
      contents.push(`  - ${link(id)}`)
      sections.push(
        mapProse(body, (prose) =>
          prose
            .replaceAll(/^(#+) /gm, "##$1 ")
            .replaceAll(/\{\{\s*GUIDE_REF\(\s*"([^"]+)"\s*\)\s*\}\}/g, (_, target) => link(target)),
        ),
      )
    }
  }
  return `${contents.join("\n")}\n\n${sections.join("\n\n")}\n`
}
