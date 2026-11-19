import type { ReactNode } from 'react'
import {
  BookOpen,
  Check,
  Clock3,
  FolderKanban,
  GraduationCap,
  Headphones,
  Layers3,
  LifeBuoy,
  ReceiptText,
  ShoppingBag,
  Target,
  UsersRound,
} from '@cosmemilton/ui/icons'
import { CmAvatar, CmBarChart, CmDataTable, CmProgress, CmRatioBar, type CmBarChartDataPoint, type CmDataTableColumn } from '@cosmemilton/ui/client'
import {
  CmMetricGrid,
  CmBadge, CmCard, CmGridContainer, CmIconBadge, CmMetricCard, CmPanel, CmRow, CmSectionHeader,
  CmStack, CmSummaryList, CmText, CmTimeline,
} from '@cosmemilton/ui/server'

const pipeline: CmBarChartDataPoint[] = [
  { label: 'Novos leads', value: 126, tone: 'info' },
  { label: 'Qualificação', value: 84, tone: 'primary' },
  { label: 'Proposta', value: 56, tone: 'accent' },
  { label: 'Negociação', value: 31, tone: 'warning' },
  { label: 'Fechados', value: 22, tone: 'success' },
]

const ticketStates = [
  { label: 'Abertos', value: 18, tone: 'warning' },
  { label: 'Em andamento', value: 24, tone: 'primary' },
  { label: 'Resolvidos', value: 86, tone: 'success' },
] as const

const courses = [
  { title: 'Fundamentos de produto', detail: '342 alunos', progress: 78, icon: <Layers3 size={16} /> },
  {
    title: 'Análise de dados para negócios',
    detail: '286 alunos',
    progress: 64,
    icon: <BookOpen size={16} />,
  },
  {
    title: 'Comunicação com clientes',
    detail: '198 alunos',
    progress: 91,
    icon: <GraduationCap size={16} />,
  },
]

const projects = [
  { title: 'Portal de parceiros', detail: 'Produto · 28 jun', progress: 82, initials: 'PP' },
  { title: 'Migração de pagamentos', detail: 'Engenharia · 02 jul', progress: 61, initials: 'MP' },
  { title: 'Campanha de inverno', detail: 'Marketing · 08 jul', progress: 37, initials: 'CI' },
]

type RecentOrder = {
  id: string
  customer: string
  initials: string
  date: string
  total: number
  status: string
  tone: 'success' | 'warning' | 'danger' | 'info'
}

const orders: RecentOrder[] = [
  {
    id: '8421',
    customer: 'Helena Costa',
    initials: 'HC',
    date: '2026-06-25',
    total: 1284,
    status: 'Pago',
    tone: 'success',
  },
  {
    id: '8420',
    customer: 'Lucas Mendes',
    initials: 'LM',
    date: '2026-06-24',
    total: 398,
    status: 'Em análise',
    tone: 'warning',
  },
  {
    id: '8419',
    customer: 'Ana Ribeiro',
    initials: 'AR',
    date: '2026-06-23',
    total: 759,
    status: 'Pago',
    tone: 'success',
  },
  {
    id: '8418',
    customer: 'Gabriel Lima',
    initials: 'GL',
    date: '2026-06-23',
    total: 249,
    status: 'Cancelado',
    tone: 'danger',
  },
  {
    id: '8417',
    customer: 'Marina Rocha',
    initials: 'MR',
    date: '2026-06-22',
    total: 546,
    status: 'Enviado',
    tone: 'info',
  },
]

const orderDate = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const orderTotal = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

const activity = [
  {
    id: 'purchase',
    label: '10:42',
    title: 'Novo pedido recebido',
    description: 'Helena Costa · #8421',
    tone: 'success',
    marker: <ShoppingBag size={13} />,
  },
  {
    id: 'case',
    label: '10:18',
    title: 'Chamado resolvido',
    description: 'Equipe de suporte · #1568',
    tone: 'info',
    marker: <Headphones size={13} />,
  },
  {
    id: 'project',
    label: '09:54',
    title: 'Etapa do projeto concluída',
    description: 'Portal de parceiros',
    tone: 'primary',
    marker: <Check size={14} />,
  },
  {
    id: 'course',
    label: '09:31',
    title: 'Nova matrícula',
    description: 'Fundamentos de produto',
    tone: 'warning',
    marker: <GraduationCap size={14} />,
  },
] as const

const secondaryMetrics = [
  {
    title: 'Retenção de clientes',
    value: '92,4%',
    description: 'nos últimos 30 dias',
    tone: 'primary',
    icon: UsersRound,
  },
  {
    title: 'Ticket médio',
    value: 'R$ 124,57',
    description: 'nos últimos 30 dias',
    tone: 'success',
    icon: ReceiptText,
  },
  {
    title: 'Conclusão de cursos',
    value: '76,3%',
    description: 'dos alunos ativos',
    tone: 'info',
    icon: GraduationCap,
  },
  {
    title: 'Satisfação (CSAT)',
    value: '96,2%',
    description: 'nos chamados avaliados',
    tone: 'warning',
    icon: LifeBuoy,
  },
] as const

function ProgressEntries({ items }: {
  items: { title: string; detail: string; progress: number; icon?: ReactNode; initials?: string }[]
}) {
  return (
    <CmStack role="list" gap="md">
      {items.map(({ title, detail, progress, icon, initials }) => (
        <CmRow key={title} role="listitem" gap="sm" align="center">
          {initials
            ? <CmAvatar size="sm" fallback={initials} aria-hidden="true" />
            : <CmIconBadge icon={icon} size="sm" aria-hidden="true" />}
          <CmStack grow minWidth={0} gap="xs">
            <CmProgress value={progress} label={title} showValue />
            <CmText size="xs" tone="muted">{detail}</CmText>
          </CmStack>
        </CmRow>
      ))}
    </CmStack>
  )
}

const orderColumns: CmDataTableColumn<RecentOrder>[] = [
  { key: 'id', header: 'Pedido', sortable: true, hideable: false, sortValue: order => Number(order.id), render: order => `#${order.id}` },
  {
    key: 'customer', header: 'Cliente', sortable: true, render: order => (
      <CmRow align="center" gap="xs">
        <CmAvatar size="xs" fallback={order.initials} aria-hidden="true" />
        {order.customer}
      </CmRow>
    ),
  },
  { key: 'date', header: 'Data', sortable: true, render: order => orderDate.format(new Date(order.date)) },
  { key: 'total', header: 'Valor', align: 'right', sortable: true, render: order => orderTotal.format(order.total) },
  { key: 'status', header: 'Situação', sortable: true, render: order => <CmBadge tone={order.tone}>{order.status}</CmBadge> },
]

export function Operations() {
  return (
    <CmStack as="section" gap="md" aria-label="Operações">
      <CmSectionHeader title="Operações" />
      <CmGridContainer columns={{ base: 1, lg: 2 }} spacing="md">
        <CmPanel id="vendas" title="Pipeline de vendas" headingLevel={3} description="Oportunidades por etapa" icon={<Target size={18} />}>
          <CmBarChart
            orientation="horizontal"
            barThickness="sm"
            data={pipeline}
            legend
            showValues
            accessibleTableLabel="Quantidade de oportunidades por etapa do pipeline"
          />
        </CmPanel>
        <CmPanel
          id="suporte"
          title="Central de suporte"
          headingLevel={3}
          description="Situação dos chamados"
          icon={<Headphones size={18} />}
          footer={
            <CmRow fullWidth align="center" justify="between" gap="sm" wrap>
              <CmRow align="center" gap="xs">
                <Clock3 size={14} aria-hidden="true" />
                <CmText size="xs">Tempo médio de primeira resposta</CmText>
              </CmRow>
              <CmText size="sm" weight="bold">1h 24min</CmText>
            </CmRow>
          }
        >
          <CmStack gap="md">
            <CmRatioBar segments={ticketStates.map(({ label, value, tone }) => ({ id: label, value, tone }))} height={10} aria-hidden="true" />
            <CmSummaryList divided={false} items={ticketStates.map(({ label, value, tone }) => ({ label, value, tone, emphasis: true }))} />
          </CmStack>
        </CmPanel>
        <CmPanel id="cursos" title="Desempenho dos cursos" headingLevel={3} description="Matrículas e taxa de conclusão" icon={<GraduationCap size={18} />}>
          <ProgressEntries items={courses} />
        </CmPanel>
        <CmPanel id="projetos" title="Progresso dos projetos" headingLevel={3} description="Entregas previstas e execução" icon={<FolderKanban size={18} />}>
          <ProgressEntries items={projects} />
        </CmPanel>
      </CmGridContainer>

      <CmGridContainer templateColumns={{ base: 'minmax(0, 1fr)', xl: 'minmax(0, 1.6fr) minmax(0, 1fr)' }} spacing="md">
        <CmCard id="pedidos" role="region" aria-label="Pedidos recentes">
          <CmDataTable title="Pedidos recentes" description="Últimas transações registradas" data={orders} columns={orderColumns}
            rowKey="id" defaultSortKey="date" defaultSortDirection="desc" tableKey="aurora.dashboard.pedidos-recentes"
            scrollAreaLabel="Pedidos recentes" tableMinWidth={500} pagination={false} />
        </CmCard>
        <CmPanel id="atividade" title="Atividade recente" headingLevel={3} description="25 de junho de 2026" icon={<Clock3 size={18} />}>
          <CmTimeline items={activity.map(event => ({
            ...event,
            label: <CmText as="time" dateTime={`2026-06-25T${event.label}:00-03:00`} inline size="xs">{event.label}</CmText>,
          }))} labelWidth={44} />
        </CmPanel>
      </CmGridContainer>

      <CmMetricGrid label="Indicadores complementares">
        {secondaryMetrics.map(({ title, value, description, tone, icon: Icon }) => (
          <CmMetricCard key={title} title={title} value={value} description={description} tone={tone} icon={<Icon size={16} aria-hidden="true" />} />
        ))}
      </CmMetricGrid>
    </CmStack>
  )
}
