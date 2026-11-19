import { lazy, Suspense, useState } from 'react'
import { useHref, useParams } from 'react-router-dom'
import { CmEmpty } from '@cosmemilton/ui/client'
import { CmDisclosure, CmFrame, CmGrid, CmGridContainer, CmLink, CmPage, CmPageHeader, CmPanel, CmStack, CmText } from '@cosmemilton/ui/server'
import { useCmTheme } from '@cosmemilton/ui/theme'
import { APP_PATHS } from '../../auth/paths'
import { AppLink } from '../../components/AppLink'
import { catalogByPath, catalogPath, type CatalogItem } from './catalog'
import type { ExampleWithSource } from './source'
import { ExampleSource } from './ExampleSource'

type Mode = 'basic' | 'advanced'
type ExampleProps = { item: CatalogItem; mode?: Mode }

function DemoFrame({ item, mode }: Required<ExampleProps>) {
  const { theme } = useCmTheme()
  const src = useHref(`${APP_PATHS.isolatedExample}/${item.category.id}/${item.slug}/${mode}?tema=${encodeURIComponent(theme.name)}`)
  return <CmFrame title={`${item.name} · ${mode === 'basic' ? 'Básico' : 'Em uso'}`} src={src} framed />
}

function SourceDisclosure({ file }: { file: string }) {
  const [opened, setOpened] = useState(false)
  return (
    <CmDisclosure title="Ver código do exemplo" onToggle={event => setOpened(event.currentTarget.open)}>
      {opened && <ExampleSource file={file} />}
    </CmDisclosure>
  )
}

function loadCategory(load: () => Promise<{ examples: Record<string, ExampleWithSource> }>) {
  return lazy(async () => {
    const { examples } = await load()
    function Example({ item, mode }: ExampleProps) {
      const example = examples[item.name]
      if (mode) {
        const View = example.sections.find(section => section.frame === mode)?.demo
        return View ? <View /> : <CmEmpty title="Exemplo não encontrado" />
      }
      return (
        <CmStack gap="lg">
          <CmGridContainer columns={{ base: 1, lg: 2 }} gap="md">
            {example.sections.map(({ title, description, demo: View, wide, frame }) => (
              <CmGrid key={title} span={wide ? { base: 1, lg: 2 } : 1}>
                <CmPanel title={title} description={description} headingLevel={2}>
                  {frame ? <DemoFrame item={item} mode={frame} /> : <View />}
                </CmPanel>
              </CmGrid>
            ))}
          </CmGridContainer>
          <SourceDisclosure file={example.source} />
        </CmStack>
      )
    }
    return { default: Example }
  })
}

const galleries = {
  estrutura: loadCategory(() => import('./estrutura')),
  navegacao: loadCategory(() => import('./navegacao')),
  formularios: loadCategory(() => import('./formularios')),
  feedback: loadCategory(() => import('./feedback')),
  dados: loadCategory(() => import('./dados')),
  tema: loadCategory(() => import('./tema')),
}

function ExampleContent({ item, mode }: ExampleProps) {
  const Gallery = galleries[item.category.id]
  return (
    <Suspense fallback={<CmText role="status">Carregando exemplo…</CmText>}>
      <Gallery key={item.path} item={item} mode={mode} />
    </Suspense>
  )
}

export function ComponentPage({ item }: { item: CatalogItem }) {
  return (
    <CmPage as="section" fullWidth padding="none" gap="lg">
      <CmText as="div" wrap="anywhere">
        <CmPageHeader title={item.label} description={item.description} layout="wrap"
          meta={<CmText inline family="mono" tone="muted" size="sm">{item.name}</CmText>}
          actions={item.docs && <CmLink href={item.docs} target="_blank" rel="noreferrer" variant="button">Documentação da API ↗</CmLink>} />
      </CmText>
      <ExampleContent item={item} />
      <AppLink href={item.categoryPath}>Voltar para {item.category.label.toLocaleLowerCase('pt-BR')}</AppLink>
    </CmPage>
  )
}

export function IsolatedExample() {
  const { category, slug, mode } = useParams()
  const item = catalogByPath.get(`${catalogPath}/${category}/${slug}`)
  if (!item || (mode !== 'basic' && mode !== 'advanced')) {
    return <CmEmpty title="Exemplo não encontrado" />
  }
  return <ExampleContent item={item} mode={mode} />
}
