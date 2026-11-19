import { useState } from 'react'
import { CmAppShell, CmButton, CmInput, CmResizable, CmSidebar } from '@cosmemilton/ui/client'
import {
  CmBadge, CmBox, CmCanvas, CmFrame, CmGridContainer, CmInspector, CmItem, CmNativeSelect,
  CmRow, CmSectionHeader, CmStack, CmSummaryList, CmText, CmTopbar, CmWorkbench,
} from '@cosmemilton/ui/server'
import { Boxes, Package, ShoppingBag } from '@cosmemilton/ui/icons'
import { normalizeSearch } from '../../../utils/normalizeSearch'
import type { ComponentExample } from '../types'

const areas = [
  { id: 'recebimento', label: 'Recebimento', description: '4 remessas aguardam conferência.', icon: Boxes },
  { id: 'separacao', label: 'Separação', description: '12 pedidos aguardam a montagem dos volumes.', icon: Package },
  { id: 'coleta', label: 'Coleta', description: '6 volumes prontos para o motorista.', icon: ShoppingBag },
]

function DispatchSidebar({ selected, select, simple = false }: { selected: string; select: (id: string) => void; simple?: boolean }) {
  const items = areas.map(area => ({
    id: area.id, label: area.label, active: selected === area.id,
    icon: simple ? undefined : <area.icon size={16} aria-hidden="true" />,
    onSelect: () => select(area.id),
  }))
  return (
    <CmSidebar standalone width="min(14rem, calc(100vw - 2rem))" minHeight={240} autoCollapse={false}
      navLabel="Etapas da expedição" brand={{ title: 'Expedição', icon: <Package size={18} />, iconLabel: 'Abrir etapas' }}
      rail={simple ? 'edge' : 'connectors'} groups={[{ id: 'etapas', label: 'Etapas', defaultOpen: true, items }]}
      footer={simple ? undefined : <CmText size="sm" tone="muted">Depósito central</CmText>} />
  )
}

function SidebarWorkspace({ simple = false }: { simple?: boolean }) {
  const [selected, select] = useState(areas[0].id)
  const area = areas.find(item => item.id === selected)!
  return (
    <CmGridContainer templateColumns={{ base: 'minmax(0, 1fr)', sm: 'auto minmax(0, 1fr)' }} gap="md">
      <DispatchSidebar selected={selected} select={select} simple={simple} />
      <CmBox as="section" surface="muted" radius="md" padding="md">
        <CmItem title={area.label} description={area.description} />
      </CmBox>
    </CmGridContainer>
  )
}

function DispatchShell() {
  const [selected, select] = useState(areas[0].id)
  const area = areas.find(item => item.id === selected)!
  return (
    <CmAppShell height={330} sidebarWidth="14rem" contentPadding="sm" chrome="glass" backdrop="grid"
      mobileMenuLabel="Abrir etapas da expedição"
      sidebar={({ closeMobileSidebar }) => <DispatchSidebar selected={selected} select={id => { select(id); closeMobileSidebar() }} />}
      topbar={({ mobileMenuButton }) => <CmTopbar start={<CmRow align="center" gap="sm">{mobileMenuButton}<CmText weight="bold">Depósito central</CmText></CmRow>} end={<CmBadge>Turno 1</CmBadge>} />}>
      <CmSectionHeader headingLevel={3} title={area.label} description={area.description} />
    </CmAppShell>
  )
}

function DispatchTopbar() {
  const [query, setQuery] = useState('')
  const filtered = areas.filter(item => normalizeSearch(item.label).includes(normalizeSearch(query)))
  return (
    <CmStack gap="md">
      <CmTopbar sticky={false} tone="surface" layout="search"
        start={<CmText weight="bold">Expedição</CmText>}
        center={<CmInput label="Buscar etapa" type="search" value={query} onChange={event => setQuery(event.target.value)} />}
        end={<CmBadge tone="success">Em operação</CmBadge>} />
      {filtered.map(item => <CmItem key={item.id} title={item.label} description={item.description} />)}
      {!filtered.length && <CmText role="status">Nenhuma etapa para esta busca.</CmText>}
    </CmStack>
  )
}

function LabelPreview({ title }: { title: string }) {
  return (
    <CmBox as="article" surface="card" border="sm" padding="md" radius="md">
      <CmItem title={title || 'Sem identificação'} description="Depósito central · Doca 3" meta={<CmBadge tone="primary">Volume 1/4</CmBadge>} />
    </CmBox>
  )
}

function LabelWorkbench() {
  const [title, setTitle] = useState('Entrega E-142')
  const [showTools, setShowTools] = useState(true)
  return (
    <CmWorkbench inspectorOpen={showTools} inspectorWidth="13rem" inspectorSticky={false}
      toolbar={<CmButton variant="outline" size="sm" aria-expanded={showTools} onClick={() => setShowTools(!showTools)}>
        {showTools ? 'Recolher ferramentas' : 'Editar etiqueta'}
      </CmButton>}
      inspector={<CmInspector title="Texto da etiqueta"><CmInput label="Identificação" value={title} onChange={event => setTitle(event.target.value)} /></CmInspector>}>
      <CmCanvas pattern="dots" padding="md" minHeight={140}><LabelPreview title={title} /></CmCanvas>
    </CmWorkbench>
  )
}

function PatternCanvas() {
  const [pattern, setPattern] = useState<'dots' | 'grid'>('dots')
  return (
    <CmStack gap="sm">
      <CmNativeSelect label="Fundo da prancheta" options={[{ label: 'Pontos', value: 'dots' }, { label: 'Grade', value: 'grid' }]}
        value={pattern} onChange={event => setPattern(event.target.value === 'grid' ? 'grid' : 'dots')} />
      <CmCanvas pattern={pattern} align="center" framed minHeight={160} padding="md"><LabelPreview title="Entrega E-142" /></CmCanvas>
    </CmStack>
  )
}

function DispatchFrame({ choose = false }: { choose?: boolean }) {
  const [step, setStep] = useState(areas[0].id)
  const area = areas.find(item => item.id === step)!
  const content = `Expedição · ${area.label}\n\n${area.description}\nLocal: Depósito central`
  return (
    <CmStack gap="sm">
      {choose && <CmNativeSelect label="Documento da etapa" options={areas.map(item => ({ label: item.label, value: item.id }))}
        value={step} onChange={event => setStep(event.target.value)} />}
      <CmFrame title={`Documento de ${area.label}`} height={145} sandbox="" src={`data:text/plain;charset=utf-8,${encodeURIComponent(content)}`} />
    </CmStack>
  )
}

function LabelInspector() {
  const [title, setTitle] = useState('Pacote A-17')
  return (
    <CmStack gap="sm">
      <CmInspector title="Impressão" description="Ajuste a identificação do volume." density="compact" footer={<CmText size="sm">Uma etiqueta por volume</CmText>}>
        <CmInput label="Texto impresso" value={title} onChange={event => setTitle(event.target.value)} />
      </CmInspector>
      <LabelPreview title={title} />
    </CmStack>
  )
}

export const workspaceExamples: Record<string, ComponentExample> = {
  CmAppShell: {
    sections: [
      {
        title: 'Área de retirada com cabeçalho',
        wide: true,
        frame: 'basic',
        demo: () => <CmAppShell height={170} contentPadding="md" topbar={<CmTopbar title="Área de retirada" sticky={false} />}><CmText>Dois pedidos aguardam retirada no balcão.</CmText></CmAppShell>,
      },
      {
        title: 'Navegação entre etapas da expedição',
        description: 'Navegue entre etapas pelo menu da prévia. O cabeçalho oferece um acionador no celular.',
        wide: true,
        frame: 'advanced',
        demo: DispatchShell,
      },
    ],
  },
  CmCanvas: {
    sections: [
      {
        title: 'Prancheta pontilhada',
        demo: () => <CmCanvas minHeight={125} pattern="dots" framed><CmBadge tone="primary">Pacote A-17</CmBadge></CmCanvas>,
      },
      {
        title: 'Etiqueta com fundo ajustável',
        description: 'Troque o fundo da prancheta ao revisar a etiqueta centralizada.',
        demo: PatternCanvas,
      },
    ],
  },
  CmFrame: {
    sections: [
      { title: 'Documento de expedição', demo: () => <DispatchFrame /> },
      {
        title: 'Seleção de documento por etapa',
        description: 'Selecione uma etapa para abrir seu documento em um quadro isolado e com título próprio.',
        demo: () => <DispatchFrame choose />,
      },
    ],
  },
  CmInspector: {
    sections: [
      {
        title: 'Propriedades do papel',
        demo: () => <CmInspector title="Papel"><CmItem title="Formato" meta="A6" /></CmInspector>,
      },
      {
        title: 'Edição de etiqueta com prévia',
        description: 'Edite uma propriedade no inspetor e confira a prévia da etiqueta.',
        demo: LabelInspector,
      },
    ],
  },
  CmResizable: {
    sections: [
      {
        title: 'Painel de leitura ajustável',
        demo: () => <CmResizable minWidth={130} initialWidth={215} maxWidth={430}><CmBox padding="md" surface="muted">Painel de leitura</CmBox></CmResizable>,
      },
      {
        title: 'Ficha de pedido com limites de largura',
        description: 'Arraste a alça da ficha ou use as setas, Home e End para testar seus limites.',
        demo: () => (
          <CmResizable minWidth={160} initialWidth={270} maxWidth={460}>
            <OrderSummary />
          </CmResizable>
        ),
      },
    ],
  },
  CmSidebar: {
    sections: [
      {
        title: 'Menu lateral de etapas',
        wide: true,
        frame: 'basic',
        demo: () => <SidebarWorkspace simple />,
      },
      {
        title: 'Navegação recolhível com grupos',
        description: 'Escolha uma etapa, recolha a navegação e reabra pela marca para recuperar o menu completo.',
        wide: true,
        frame: 'advanced',
        demo: SidebarWorkspace,
      },
    ],
  },
  CmTopbar: {
    sections: [
      {
        title: 'Título e identificação da filial',
        wide: true,
        frame: 'basic',
        demo: () => <CmTopbar sticky={false} start={<CmText weight="bold">Estoque</CmText>} end={<CmBadge>Recife</CmBadge>} />,
      },
      {
        title: 'Busca central de etapas',
        description: 'Experimente a pesquisa central para filtrar os resultados sem sair do painel.',
        wide: true,
        frame: 'advanced',
        demo: DispatchTopbar,
      },
    ],
  },
  CmWorkbench: {
    sections: [
      {
        title: 'Área de trabalho da etiqueta',
        wide: true,
        demo: () => <CmWorkbench header={<CmSectionHeader title="Etiqueta de envio" headingLevel={3} />}><CmCanvas minHeight={110}><LabelPreview title="Entrega E-142" /></CmCanvas></CmWorkbench>,
      },
      {
        title: 'Editor com inspetor recolhível',
        description: 'Edite a etiqueta pelo inspetor e recolha as ferramentas preservando o valor digitado.',
        wide: true,
        demo: LabelWorkbench,
      },
    ],
  },
}

function OrderSummary() {
  return (
    <CmBox as="article" padding="md" surface="muted" radius="md">
      <CmSectionHeader headingLevel={3} title="Pedido E-142" />
      <CmSummaryList layout="stacked" items={[{ label: 'Cliente', value: 'Aquarela Studio' }, { label: 'Destino', value: 'Centro de distribuição de Fortaleza' }]} />
    </CmBox>
  )
}
