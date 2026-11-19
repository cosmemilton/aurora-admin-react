import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { createRequire } from 'node:module'
import ts from 'typescript'

const problems = []
const simpleTableTags = new Set(['caption', 'colgroup', 'col', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td'])

async function checkDirectory(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const filename = path.join(directory, entry.name)
    if (entry.isDirectory()) {
      await checkDirectory(filename)
      continue
    }
    if (/\.(?:css|scss|sass|less)$/i.test(entry.name)) {
      problems.push(`${filename} — forneça os estilos em @cosmemilton/ui.`)
      continue
    }
    if (!/\.tsx?$/.test(entry.name)) continue
    const file = ts.createSourceFile(filename, await readFile(filename, 'utf8'), ts.ScriptTarget.Latest, true)
    const tableComponents = new Set()
    for (const statement of file.statements) {
      if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) continue
      const source = statement.moduleSpecifier.text
      if (/\.(?:css|scss|sass|less)(?:\?|$)/.test(source) && !source.startsWith('@cosmemilton/ui/')) {
        problems.push(`${filename} — importe a folha de estilos da biblioteca de UI.`)
      }
      if (!['@cosmemilton/ui', '@cosmemilton/ui/server'].includes(source)) continue
      const imports = statement.importClause?.namedBindings
      if (imports && ts.isNamedImports(imports)) {
        for (const item of imports.elements) {
          if ((item.propertyName ?? item.name).text === 'CmTable') tableComponents.add(item.name.text)
        }
      }
    }
    function visit(node, inSimpleTable = false) {
      if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) {
        const tag = (ts.isJsxElement(node) ? node.openingElement : node).tagName
        const name = tag.getText(file)
        if (tableComponents.has(name)) inSimpleTable = true
        if (ts.isIdentifier(tag) && /^[a-z]/.test(name) && !(inSimpleTable && simpleTableTags.has(name))) {
          const { line } = file.getLineAndCharacterOfPosition(node.getStart(file))
          problems.push(`${filename}:${line + 1} — substitua <${name}> pelo componente da UI.`)
        }
      }
      ts.forEachChild(node, child => visit(child, inSimpleTable))
    }
    visit(file)
  }
}

await checkDirectory('src')
// Keep the gallery in sync when the installed UI package gains or removes components.
const require = createRequire(import.meta.url)
const manifest = require('@cosmemilton/ui/manifest.json')
const catalog = JSON.parse(await readFile('src/pages/componentes/componentList.json', 'utf8'))
const galleryNames = Object.values(catalog).flat().map(([name]) => name)
const publishedNames = Object.keys(manifest).filter(name => /^Cm[A-Z]/.test(name))
if (new Set(galleryNames).size !== galleryNames.length) problems.push('Catálogo — componente duplicado.')
for (const name of publishedNames) {
  if (!galleryNames.includes(name)) problems.push(`Catálogo — falta a página de ${name}.`)
}
for (const name of galleryNames) {
  if (!publishedNames.includes(name)) problems.push(`Catálogo — ${name} não consta no pacote instalado.`)
}
if (problems.length) {
  console.error(problems.join('\n'))
  process.exitCode = 1
}
