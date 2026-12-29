import { existsSync, readFileSync } from "node:fs"
import path from "node:path"

import ts from "typescript"

export interface SourceEntry {
  id: string
  file: string
  code: string
}

const PACKAGE_NAME = "@iivanpopov/arcana"

const resolveLocalImport = (fromFile: string, specifier: string) => {
  const base = path.resolve(path.dirname(fromFile), specifier)
  for (const candidate of [base, `${base}.ts`, `${base}.svelte.ts`, path.join(base, "index.ts")]) {
    if (existsSync(candidate)) return candidate
  }
  return base
}

const findSourceFile = (dir: string, id: string) => {
  for (const ext of [".svelte.ts", ".ts"]) {
    const candidate = path.join(dir, `${id}${ext}`)
    if (existsSync(candidate)) return candidate
  }
  throw new Error(`Missing source file for "${id}" in ${dir}`)
}

const collectImportNames = (
  node: ts.ImportDeclaration | ts.ExportDeclaration,
): string[] | undefined => {
  if (ts.isImportDeclaration(node)) {
    const bindings = node.importClause?.namedBindings
    if (!bindings || !ts.isNamedImports(bindings)) return
    return bindings.elements.map((element) => (element.propertyName ?? element.name).text)
  }
  const clause = node.exportClause
  if (!clause || !ts.isNamedExports(clause)) return
  return clause.elements.map((element) => (element.propertyName ?? element.name).text)
}

const rewriteLocalImports = (
  implFile: string,
  raw: string,
  implToId: ReadonlyMap<string, string>,
  exportSet: ReadonlySet<string>,
) => {
  const sourceFile = ts.createSourceFile(implFile, raw, ts.ScriptTarget.ESNext, true)
  const replacements: Array<{ start: number; end: number; text: string }> = []
  const uses = new Set<string>()

  for (const statement of sourceFile.statements) {
    if (!ts.isImportDeclaration(statement) && !ts.isExportDeclaration(statement)) continue
    const specifier = statement.moduleSpecifier
    if (!specifier || !ts.isStringLiteral(specifier) || !specifier.text.startsWith(".")) continue

    const target = resolveLocalImport(implFile, specifier.text)
    const targetId = implToId.get(target)
    if (targetId) {
      uses.add(targetId)
      replacements.push({
        start: specifier.getStart(sourceFile) + 1,
        end: specifier.getEnd() - 1,
        text: PACKAGE_NAME,
      })
      continue
    }

    const imported = collectImportNames(statement)
    if (
      path.basename(target) === "index.ts" &&
      imported &&
      imported.length > 0 &&
      imported.every((name) => exportSet.has(name))
    ) {
      for (const name of imported) uses.add(name)
      replacements.push({
        start: specifier.getStart(sourceFile) + 1,
        end: specifier.getEnd() - 1,
        text: PACKAGE_NAME,
      })
      continue
    }

    throw new Error(
      `Private local import "${specifier.text}" in ${implFile} cannot be emitted by arcana source`,
    )
  }

  let code = raw.replaceAll("\r\n", "\n")
  for (const { start, end, text } of replacements.toSorted((a, b) => b.start - a.start)) {
    code = code.slice(0, start) + text + code.slice(end)
  }

  return { code: code.trimEnd(), uses: [...uses].toSorted() }
}

export const buildSources = (root: string, exportNames: string[]): SourceEntry[] => {
  const guideFiles = new Bun.Glob("src/**/guide.md").scanSync({ cwd: root, absolute: true })
  const discovered = [...guideFiles].toSorted().map((guideFile) => {
    const dir = path.dirname(guideFile)
    const id = path.basename(dir)
    const implFile = findSourceFile(dir, id)
    return { id, implFile, file: path.basename(implFile) }
  })

  const exportSet = new Set(exportNames)
  const missing = exportNames.filter((name) => !discovered.some((entry) => entry.id === name))
  if (missing.length > 0) throw new Error(`Missing source files for ${missing.join(", ")}`)

  const implToId = new Map(discovered.map((entry) => [entry.implFile, entry.id]))
  return discovered.map(({ id, implFile, file }) => {
    const raw = readFileSync(implFile, "utf8").replaceAll("\r\n", "\n")
    const { code, uses } = rewriteLocalImports(implFile, raw, implToId, exportSet)
    const header = [`// file: ${file}`]
    if (uses.length > 0) {
      const hint = uses.length === 1 ? uses[0] : "<id>"
      header.push(
        `// uses: ${uses.join(", ")} (import from "${PACKAGE_NAME}" or run \`arcana source ${hint}\`)`,
      )
    }
    return { id, file, code: `${header.join("\n")}\n${code}` }
  })
}

export const listSources = (sources: readonly SourceEntry[]) =>
  JSON.stringify(sources.map(({ id, file }) => ({ id, file })))

export const getSource = (sources: readonly SourceEntry[], id: string) => {
  const entry = sources.find((item) => item.id === id)
  if (!entry) {
    throw new Error(`Unknown source "${id}". Run \`arcana source --list\` to see available IDs.`)
  }
  return entry.code
}
