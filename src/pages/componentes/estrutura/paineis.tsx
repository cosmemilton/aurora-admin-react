import { useState } from 'react'
import { CmButton, CmDataTable, CmInput, CmScrollArea } from '@cosmemilton/ui/client'
import {
  CmBadge, CmBox, CmDisclosure, CmFilterBar, CmItem, CmListPanel, CmMetricCard, CmMetricGrid, CmNativeSelect,
  CmPage, CmPageHeader, CmPanel, CmRow, CmSectionHeader, CmSkeleton, CmStack, CmSummaryList, CmTable, CmText, CmToolbar,
} from '@cosmemilton/ui/server'
import { CalendarDays, Clock3, Headphones } from '@cosmemilton/ui/icons'
import { AppLink } from '../../../components/AppLink'
import { normalizeSearch } from '../../../utils/normalizeSearch'
import type { ComponentExample } from '../types'

const shipments = [
  { code: 'E-142', city: 'Fortaleza', status: 'Em trânsito' },
  { code: 'E-148', city: 'Recife', status: 'Recebida' },
  { code: 'E-151', city: 'Natal', status: 'Agendada' },
  { code: 'E-166', city: 'Fortaleza', status: 'Recebida' },
]
const shipmentColumns = [
  { key: 'code', header: 'Remessa', sortable: true },
  { key: 'city', header: 'Destino', sortable: true },
  { key: 'status', header: 'Situação' },
]
const statusOptions = ['Todas', 'Em trânsito', 'Recebida', 'Agendada'].map(label => ({ label, value: label }))

function ShipmentFilters({ advanced = false, panel = false }: { advanced?: boolean; panel?: boolean }) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('Todas')
  const data = shipments.filter(item => normalizeSearch(item.city).includes(normalizeSearch(query))
    && (status === 'Todas' || item.status === status))
  const fields = (
    <>
      <CmInput label="Cidade de destino" value={query} placeholder="Buscar cidade" onChange={event => setQuery(event.target.value)} />
      {advanced && <CmNativeSelect label="Situação da remessa" value={status} options={statusOptions} onChange={event => setStatus(event.target.value)} />}
    </>
  )
  const table = <CmDataTable data={data} columns={shipmentColumns} rowKey="code" density="compact" pagination={false} scrollAreaLabel="Remessas" emptyTitle="Nenhuma remessa encontrada" />
  return panel ? (
    <CmListPanel title="Remessas do turno" description={`${data.length} de ${shipments.length} remessas`} filters={fields} filterLabel="Filtrar remessas">
      {table}
    </CmListPanel>
  ) : (
    <CmStack gap="md">
      <CmFilterBar wrap gap="sm" aria-label="Filtrar destinos">{fields}</CmFilterBar>
      <CmText size="sm" role="status">{data.length ? data.map(item => `${item.code} · ${item.city}`).join(' / ') : 'Nenhuma remessa para estes filtros.'}</CmText>
    </CmStack>
  )
}

function PeriodHeader() {
  const [period, setPeriod] = useState('semana')
  return (
    <CmPageHeader layout="wrap" title="Agenda de entregas" icon={<CalendarDays aria-hidden="true" />}
      description={period === 'semana' ? '26 entregas distribuídas em sete dias.' : '6 entregas previstas para hoje.'}
      actions={<CmNativeSelect label="Período da agenda" value={period} onChange={event => setPeriod(event.target.value)}
        options={[{ label: 'Esta semana', value: 'semana' }, { label: 'Hoje', value: 'dia' }]} />} />
  )
}

function ShipmentSection() {
  const [all, setAll] = useState(false)
  return (
    <CmStack gap="sm">
      <CmSectionHeader title="Últimas remessas" headingLevel={3} bordered icon={<CalendarDays aria-hidden="true" />}
        actions={<CmButton size="sm" variant="outline" aria-expanded={all} onClick={() => setAll(!all)}>{all ? 'Mostrar duas' : 'Ver todas'}</CmButton>} />
      {(all ? shipments : shipments.slice(0, 2)).map(item => <CmItem key={item.code} title={item.code} description={item.city} meta={item.status} />)}
    </CmStack>
  )
}

function TicketPanel() {
  const [period, setPeriod] = useState('hoje')
  const today = period === 'hoje'
  return (
    <CmPanel title="Central de suporte" icon={<Headphones aria-hidden="true" />} description="Situação dos chamados"
      actions={<CmNativeSelect label="Período" value={period} onChange={event => setPeriod(event.target.value)}
        options={[{ value: 'hoje', label: 'Hoje' }, { value: 'ontem', label: 'Ontem' }]} />}
      footer={<CmRow align="center" justify="between" wrap gap="sm"><CmRow align="center" gap="xs"><Clock3 size={16} aria-hidden="true" />Primeira resposta</CmRow><CmText weight="bold">{today ? '24 min' : '32 min'}</CmText></CmRow>}>
      <CmSummaryList items={[{ label: 'Abertos', value: today ? 18 : 24 }, { label: 'Resolvidos', value: today ? 41 : 37, tone: 'success' }]} />
    </CmPanel>
  )
}

function ShipmentHistory({ grouped = false }: { grouped?: boolean }) {
  return (
    <CmScrollArea height={128}>
      <CmStack gap="sm">
        {shipments.map(item => grouped ? (
          <CmDisclosure key={item.code} title={item.code} meta={<CmBadge>{item.status}</CmBadge>}>
            <CmItem title="Destino" description={item.city} />
          </CmDisclosure>
        ) : <CmItem key={item.code} title={item.code} description={item.city} />)}
      </CmStack>
    </CmScrollArea>
  )
}

function LoadingCard() {
  const [loading, setLoading] = useState(true)
  return (
    <CmStack gap="md">
      <CmButton variant="outline" onClick={() => setLoading(!loading)}>{loading ? 'Exibir dados' : 'Simular carregamento'}</CmButton>
      <CmBox aria-busy={loading} minHeight={110} surface="muted" padding="md" radius="md">
        {loading ? <CmSkeleton lines={3} /> : <CmItem title="Pedido #142" description="Recebido e em separação." meta={<CmBadge tone="primary">Em preparo</CmBadge>} />}
      </CmBox>
    </CmStack>
  )
}

function RegionToolbar({ detailed = false }: { detailed?: boolean }) {
  const [region, setRegion] = useState('Recife')
  const [changedOnly, setChangedOnly] = useState(false)
  const rows = shipments.filter(item => item.city === region && (!changedOnly || item.status === 'Recebida'))
  return (
    <CmStack gap="sm">
      <CmToolbar wrap inset={detailed} gap="sm" align="end">
        <CmNativeSelect label="Filial" value={region} onChange={event => setRegion(event.target.value)}
          options={['Recife', 'Fortaleza', 'Natal'].map(city => ({ label: city, value: city }))} />
        {detailed && <CmButton variant="outline" aria-pressed={changedOnly} onClick={() => setChangedOnly(!changedOnly)}>
          {changedOnly ? 'Listar todas' : 'Somente recebidas'}
        </CmButton>}
      </CmToolbar>
      <CmText role="status">{rows.length} remessa(s) em {region}</CmText>
    </CmStack>
  )
}

function CompactTable() {
  return (
    <CmStack gap="md">
      <CmTable caption="Conferência de volumes por destino" label="Conferência de volumes" density="compact" tableMinWidth={440}>
        <thead><tr><th scope="col">Destino</th><th scope="col">Conferidos</th><th scope="col">Pendentes</th></tr></thead>
        <tbody>
          <tr><th scope="row">Recife</th><td>12</td><td>3</td></tr>
          <tr><th scope="row">Fortaleza</th><td>8</td><td>2</td></tr>
        </tbody>
        <tfoot><tr><th scope="row">Total</th><td>20</td><td>5</td></tr></tfoot>
      </CmTable>
      <AppLink href="/app/componentes/dados/data-table">Ordenação, colunas e detalhes com CmDataTable</AppLink>
    </CmStack>
  )
}

export const panelExamples: Record<string, ComponentExample> = {
  CmDisclosure: {
    sections: [
      {
        title: 'Endereço recolhível',
        demo: () => <CmDisclosure title="Endereço de cobrança"><CmText>Av. Santos Dumont, 420 · Fortaleza</CmText></CmDisclosure>,
      },
      {
        title: 'Instruções editáveis que preservam o texto',
        description: 'Edite a observação e recolha a seção. O texto é preservado ao abri-la novamente.',
        demo: () => (
          <CmDisclosure title="Instruções para o motorista" meta={<CmBadge tone="info">Editável</CmBadge>} defaultOpen>
            <CmInput label="Observação" defaultValue="Utilize o portão lateral." />
          </CmDisclosure>
        ),
      },
    ],
  },
  CmFilterBar: {
    sections: [
      { title: 'Busca por cidade', demo: () => <ShipmentFilters /> },
      {
        title: 'Cidade e situação da remessa',
        description: 'Cruze cidade e situação para atualizar a lista de remessas.',
        demo: () => <ShipmentFilters advanced />,
      },
    ],
  },
  CmListPanel: {
    sections: [
      {
        title: 'Lista de pontos de retirada',
        wide: true,
        demo: () => <CmListPanel title="Pontos de retirada"><CmItem title="Centro" description="Segunda a sexta, das 8h às 17h" /></CmListPanel>,
      },
      {
        title: 'Remessas com filtros e contagem',
        description: 'O painel mantém título, contagem, filtros responsivos e tabela alinhados.',
        wide: true,
        demo: () => <ShipmentFilters advanced panel />,
      },
    ],
  },
  CmMetricGrid: {
    sections: [
      {
        title: 'Resumo das entregas',
        wide: true,
        demo: () => <CmMetricGrid label="Resumo das entregas" columns={{ base: 1, sm: 2 }}><CmMetricCard title="Previstas" value="26" /><CmMetricCard title="Em rota" value="18" /></CmMetricGrid>,
      },
      {
        title: 'Indicadores de expedição por situação',
        description: 'Defina uma, duas ou três colunas por breakpoint e dê um nome acessível ao conjunto.',
        wide: true,
        demo: () => (
          <CmMetricGrid label="Indicadores da expedição" columns={{ base: 1, sm: 2, lg: 3 }}>
            <CmMetricCard title="Despachadas" value="82" tone="primary" accent="top" />
            <CmMetricCard title="No prazo" value="96%" tone="success" accent="top" />
            <CmMetricCard title="Em análise" value="3" tone="warning" accent="top" />
          </CmMetricGrid>
        ),
      },
    ],
  },
  CmPage: {
    sections: [
      {
        title: 'Resumo de atendimento',
        demo: () => <CmPage as="article" padding="sm" gap="sm"><CmText as="h3" weight="bold">Atendimento</CmText><CmText>3 solicitações no turno.</CmText></CmPage>,
      },
      {
        title: 'Página de detalhe de um pedido',
        description: 'Combine largura máxima, margem interna e distância entre as seções de um detalhe de pedido.',
        demo: () => <CmPage as="article" maxWidth="sm" gap="md" padding="md"><CmSectionHeader title="Pedido #142" headingLevel={3} description="Resumo para expedição" /><CmSummaryList items={[{ label: 'Volumes', value: '4' }, { label: 'Transportadora', value: 'Rota Norte' }]} /></CmPage>,
      },
    ],
  },
  CmPageHeader: {
    sections: [
      {
        title: 'Título e descrição',
        wide: true,
        frame: 'basic',
        demo: () => <CmPageHeader title="Expedição" description="Acompanhe as remessas em trânsito." />,
      },
      {
        title: 'Agenda com seletor de período',
        description: 'O seletor de período atualiza o resumo e acompanha a quebra das ações em telas estreitas.',
        wide: true,
        frame: 'advanced',
        demo: PeriodHeader,
      },
    ],
  },
  CmPanel: {
    sections: [
      {
        title: 'Solicitações do dia',
        demo: () => <CmPanel title="Solicitações do dia"><CmItem title="Revisão de contrato" meta="09h30" /></CmPanel>,
      },
      {
        title: 'Central de suporte com indicador no rodapé',
        description: 'Altere o período no cabeçalho e acompanhe o tempo de resposta no rodapé.',
        demo: TicketPanel,
      },
    ],
  },
  CmScrollArea: {
    sections: [
      { title: 'Lista com altura limitada', demo: () => <ShipmentHistory /> },
      {
        title: 'Grupos de remessas expansíveis',
        description: 'Os grupos expansíveis crescem dentro da área de rolagem limitada.',
        demo: () => <ShipmentHistory grouped />,
      },
    ],
  },
  CmSectionHeader: {
    sections: [
      {
        title: 'Título da seção e descrição',
        demo: () => <CmSectionHeader title="Clientes da carteira" headingLevel={3} description="Contatos acompanhados pela equipe comercial." />,
      },
      {
        title: 'Lista expandida pelo cabeçalho',
        description: 'A ação do cabeçalho expande a listagem sem sair da seção.',
        demo: ShipmentSection,
      },
    ],
  },
  CmSkeleton: {
    sections: [
      { title: 'Linha de carregamento', demo: () => <CmSkeleton width="75%" height={14} /> },
      {
        title: 'Transição do carregamento para o pedido',
        description: 'Alterne entre o carregamento e o pedido para comparar o espaço reservado.',
        demo: LoadingCard,
      },
    ],
  },
  CmTable: {
    sections: [
      {
        title: 'Tabela de horários',
        wide: true,
        demo: () => <CmTable caption="Horário de retirada" label="Horário de retirada"><thead><tr><th scope="col">Dia</th><th scope="col">Horário</th></tr></thead><tbody><tr><th scope="row">Sábado</th><td>8h–12h</td></tr></tbody></CmTable>,
      },
      {
        title: 'Conferência de volumes com totais',
        description: 'Uma matriz fixa usa cabeçalhos de linha, totais e rolagem interna em telas pequenas.',
        wide: true,
        demo: CompactTable,
      },
    ],
  },
  CmToolbar: {
    sections: [
      { title: 'Seletor de filial', demo: () => <RegionToolbar /> },
      {
        title: 'Barra com filtro de recebimento',
        description: 'Combine a escolha da filial com uma ação para exibir somente as remessas recebidas.',
        demo: () => <RegionToolbar detailed />,
      },
    ],
  },
}
