import path from "node:path"

import ts from "typescript"

const stripBarrelImport = (text: string) => text.replaceAll('import("./index.js").', "")

const getDeclarationText = (decl: ts.Node, sourceFile: ts.SourceFile) => {
  const doc = ts.getJSDocCommentsAndTags(decl).find(ts.isJSDoc)
  const start = doc ? doc.getStart(sourceFile) : decl.getStart(sourceFile)
  return sourceFile.text
    .slice(start, decl.getEnd())
    .trim()
    .replace(/^(?:\/\*\*[\s\S]*?\*\/\s*)?export\s+/, (match) => match.replace(/export\s+$/, ""))
}

const getCallableNode = (symbol: ts.Symbol): ts.FunctionLikeDeclarationBase | undefined => {
  for (const decl of symbol.getDeclarations() ?? []) {
    if (
      ts.isFunctionDeclaration(decl) ||
      ts.isFunctionExpression(decl) ||
      ts.isArrowFunction(decl)
    ) {
      return decl
    }
    if (
      ts.isVariableDeclaration(decl) &&
      decl.initializer &&
      (ts.isArrowFunction(decl.initializer) || ts.isFunctionExpression(decl.initializer))
    ) {
      return decl.initializer
    }
  }
}

const isHidden = (node: ts.Node) =>
  ts.getJSDocTags(node).some((tag) => tag.tagName.text === "ignore")

const collectReferencedTypes = (
  program: ts.Program,
  checker: ts.TypeChecker,
  fn: ts.FunctionLikeDeclarationBase,
) => {
  const seen = new Set<ts.Node>()
  const collected: string[] = []

  const visit = (node: ts.Node) => {
    let typeName: ts.Node | undefined
    if (ts.isTypeReferenceNode(node)) {
      typeName = node.typeName
    } else if (ts.isExpressionWithTypeArguments(node)) {
      typeName = node.expression
    }
    if (typeName) {
      const symbol = checker.getSymbolAtLocation(typeName)
      const resolved =
        symbol && symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol
      for (const target of resolved?.getDeclarations() ?? []) {
        if (!ts.isInterfaceDeclaration(target) && !ts.isTypeAliasDeclaration(target)) continue
        const targetFile = target.getSourceFile()
        if (program.isSourceFileDefaultLibrary(targetFile)) continue
        if (targetFile.fileName.includes(`${path.sep}node_modules${path.sep}`)) continue
        if (isHidden(target)) continue
        if (seen.has(target)) continue
        seen.add(target)
        collected.push(getDeclarationText(target, targetFile))
        visit(target)
      }
    }
    ts.forEachChild(node, visit)
  }

  for (const param of fn.typeParameters ?? []) visit(param)
  for (const param of fn.parameters) {
    if (param.type) visit(param.type)
  }
  if (fn.type) visit(fn.type)

  return collected
}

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
    // Resolve types through the public barrel so return types use their exported names.
    const declarations = calls.map((call) => {
      const signature = checker.signatureToString(call, file, ts.TypeFormatFlags.NoTruncation)
      return `declare function ${symbol.name}${stripBarrelImport(signature)}`
    })

    const resolved = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol
    const fn = getCallableNode(resolved)
    const types = fn ? collectReferencedTypes(program, checker, fn) : []
    const body = [...declarations, ...types].join("\n\n")
    signatures.set(symbol.name, `\`\`\`ts\n${body}\n\`\`\``)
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
