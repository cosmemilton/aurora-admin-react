import { useId, useState } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { CmCodeBlock } from '@cosmemilton/ui/client'
import { CmFrame, CmNativeSelect, CmStack } from '@cosmemilton/ui/server'
import { CmThemeScript } from '@cosmemilton/ui/theme'
import { themes } from '../../../layout/themes'

// A fresh document executes the actual SSR bootstrap before its body is read.
// It contains only library output and this fixed viewer, with no storage or parent access.
const reportAttributes = `
  const root = document.documentElement;
  document.querySelector('output').textContent = ['data-theme', 'data-density', 'data-cm-skin']
    .map(name => name + '="' + root.getAttribute(name) + '"').join('\\n');`

export default function ScriptPreview({ configure = false }: { configure?: boolean }) {
  const id = useId()
  const [name, setName] = useState('cm-v4-light')
  const density = configure ? 'compact' : 'default'
  const script = renderToStaticMarkup(<CmThemeScript id={id} storageKey={false} defaultThemeName={name} defaultDensity={density} skin="aurora-ops" />)
  const documentSource = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Atributos iniciais</title>${script}</head><body><pre><output></output></pre><script>${reportAttributes}</script></body></html>`
  return (
    <CmStack gap="sm">
      {configure && <CmNativeSelect label="Tema inicial do documento" value={name} onChange={event => setName(event.target.value)}
        options={themes.map(theme => ({ value: theme.id, label: theme.label }))} />}
      <CmCodeBlock language="tsx" filename="Documento.tsx" code={`<CmThemeScript storageKey={false} defaultThemeName="${name}"\n  defaultDensity="${density}" skin="aurora-ops" />`} />
      <CmFrame title="Atributos do documento antes da hidratação" height={103} sandbox="allow-scripts" srcDoc={documentSource} />
    </CmStack>
  )
}
