/// <reference types="vite/client" />
import { lazy, Suspense } from 'react'
import { CmCodeBlock } from '@cosmemilton/ui/client'
import { CmText } from '@cosmemilton/ui/server'

const files = import.meta.glob<string>('./*/*.tsx', { query: '?raw', import: 'default' })
const viewers = Object.fromEntries(Object.entries(files).map(([path, read]) => [
  path.slice(2),
  lazy(async () => {
    const code = await read()
    return { default: () => <CmCodeBlock code={code} language="tsx" filename={'src/pages/componentes/' + path.slice(2)}
      copyLabel="Copiar arquivo" copiedLabel="Copiado" copyErrorLabel="Falha ao copiar" maxHeight="60vh" /> }
  }),
]))

export function ExampleSource({ file }: { file: string }) {
  const Viewer = viewers[file]
  return <Suspense fallback={<CmText role="status">Carregando código…</CmText>}><Viewer /></Suspense>
}
