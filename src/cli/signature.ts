import path from "node:path"

import ts from "typescript"

const readSignatures = (root: string) => {
  const entry = path.resolve(root, "src/index.ts")
  const program = ts.createProgram([entry], {
    target: ts.ScriptTarget.ESNext,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    strict: true,
    types: [],
  })
  const checker = program.getTypeChecker()
  const file = program.getSourceFile(entry)
  const module = file && checker.getSymbolAtLocation(file)
  if (!file || !module) throw new Error(`Missing entry module ${entry}`)

  const signatures = new Map<string, string>()
  for (const symbol of checker.getExportsOfModule(module)) {
    const calls = checker.getTypeOfSymbolAtLocation(symbol, file).getCallSignatures()
    if (calls.length === 0) continue
    // Resolve types through the public barrel so private class names use their exported aliases.
    const declarations = calls.map((call) => {
      const signature = checker.signatureToString(call, file, ts.TypeFormatFlags.NoTruncation)
      return `declare function ${symbol.name}${signature.replaceAll('import("./index.js").', "")}`
    })
    signatures.set(symbol.name, ["```ts", ...declarations, "```"].join("\n"))
  }
  return signatures
}

export const createSignature = (root: string) => {
  let signatures: Map<string, string> | undefined
  return (args: string[]) => {
    if (args.length !== 1) throw new Error("SIGNATURE expects one public export name")
    signatures ??= readSignatures(root)
    const signature = signatures.get(args[0])
    if (!signature) throw new Error(`Unknown callable export "${args[0]}"`)
    return signature
  }
}
