import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CmButton, CmCommand, CmContextMenu, CmDropdownMenu, CmMegaMenu, CmMegaMenuSearch,
  CmMenubar, CmNavigationMenu, CmPagination, CmSplitButton, CmUserMenu,
} from '@cosmemilton/ui/client'
import { CmBadge, CmBreadcrumb, CmButtonGroup, CmRow, CmStack, CmSummaryList, CmText } from '@cosmemilton/ui/server'
import { CalendarDays, ClipboardList, FileBarChart, Home, Plus, ShoppingBag } from '@cosmemilton/ui/icons'
import { AppLink, RouterLink } from '../../../components/AppLink'
import { withSource } from '../source'
import { buttonSections } from './botoes'

const orders = [
  { label: 'Pedido 1048', value: 'Em separação' },
  { label: 'Pedido 1049', value: 'Pronto' },
  { label: 'Pedido 1050', value: 'Em separação' },
  { label: 'Pedido 1051', value: 'Entregue' },
  { label: 'Pedido 1052', value: 'Pronto' },
  { label: 'Pedido 1053', value: 'Entregue' },
]
const stages = ['Todos', 'Em separação', 'Pronto', 'Entregue']
const shortcuts = [
  { id: 'pedidos', label: 'Pedidos de venda', description: 'Consulte os pedidos do ERP.', href: '/app/erp/pedidos', icon: <ShoppingBag size={16} />, keywords: ['compras', 'vendas'] },
  { id: 'agenda', label: 'Agenda técnica', description: 'Veja as visitas por técnico.', href: '/app/servicos/agenda', icon: <CalendarDays size={16} />, keywords: ['visita', 'atendimento'] },
  { id: 'financeiro', label: 'Relatório financeiro', description: 'Confira vencimentos e liquidações.', href: '/app/relatorios/financeiro', icon: <FileBarChart size={16} />, keywords: ['contas', 'dinheiro'] },
]
const groups = [
  { id: 'operacao', label: 'Operação', items: shortcuts.slice(0, 2) },
  { id: 'relatorios', label: 'Relatórios', items: shortcuts.slice(2) },
]

function QuantityButtons() {
  const [quantity, setQuantity] = useState(1)
  return (
    <CmStack gap="sm" align="start">
      <CmButtonGroup aria-label="Ajustar quantidade">
        <CmButton variant="outline" disabled={quantity === 0} onClick={() => setQuantity(value => value - 1)}>Retirar</CmButton>
        <CmButton icon={<Plus size={16} />} onClick={() => setQuantity(value => value + 1)}>Adicionar</CmButton>
      </CmButtonGroup>
      <CmText role="status">{quantity} {quantity === 1 ? 'unidade' : 'unidades'} no pedido</CmText>
    </CmStack>
  )
}

function OrderFilters({ control }: { control: 'group' | 'menu' | 'split' }) {
  const [stage, setStage] = useState('Todos')
  const matches = orders.filter(order => stage === 'Todos' || stage === order.value)
  return (
    <CmStack gap="md">
      {control === 'group' && <CmButtonGroup aria-label="Situação do pedido">
        {['Todos', 'Pronto'].map(value => <CmButton key={value} variant={value === stage ? 'solid' : 'outline'}
          aria-pressed={value === stage} onClick={() => setStage(value)}>{value}</CmButton>)}
      </CmButtonGroup>}
      {control === 'menu' && <CmMenubar aria-label="Filtrar pedidos" trailing={<CmBadge>{matches.length}</CmBadge>}
        items={stages.map(value => ({ id: value, label: value, active: value === stage, onClick: () => setStage(value) }))} />}
      {control === 'split' && <CmRow><CmSplitButton selected={stage} onSelect={setStage}
        options={stages.map(value => ({ label: value, value, icon: <ClipboardList size={16} /> }))} /></CmRow>}
      <CmSummaryList items={matches} />
    </CmStack>
  )
}

function QueueMenu({ contextual = false, full = false }: { contextual?: boolean; full?: boolean }) {
  const [priority, setPriority] = useState(false)
  const [owner, setOwner] = useState('Sem responsável')
  const actions = [
    { id: 'prioridade', label: priority ? 'Retirar prioridade' : 'Priorizar pedido', onSelect: () => setPriority(value => !value) },
    ...(full ? [{ id: 'assumir', label: 'Assumir atendimento', disabled: owner !== 'Sem responsável', onSelect: () => setOwner('Marina Costa') }] : []),
  ]
  return (
    <CmStack gap="sm" align="start">
      {contextual ? <CmContextMenu items={actions} target={
        <CmButton variant="outline" aria-haspopup="menu" onClick={event => {
          // O clique do acionador não deve chegar ao listener que fecha o menu por clique externo.
          event.stopPropagation()
          const rect = event.currentTarget.getBoundingClientRect()
          event.currentTarget.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: rect.left, clientY: rect.bottom }))
        }}>Ações do pedido 1048</CmButton>
      } /> : <CmDropdownMenu keyboardNavigation dismissOnEscape header={full ? 'Pedido 1048' : undefined} items={actions}
        trigger={({ ref, toggle, open, onKeyDown }) => <CmButton ref={ref} aria-expanded={open} aria-haspopup="menu" onKeyDown={onKeyDown} onClick={toggle}>Ações do pedido</CmButton>} />}
      <CmRow align="center" gap="sm" wrap>
        <CmBadge tone={priority ? 'warning' : 'default'}>{priority ? 'Prioritário' : 'Prioridade normal'}</CmBadge>
        {full && <CmText>{owner}</CmText>}
      </CmRow>
    </CmStack>
  )
}

function Commands({ full = false }: { full?: boolean }) {
  const navigate = useNavigate()
  return <CmCommand title="Ir para uma área" placeholder="Buscar destino" emptyMessage="Nenhum destino encontrado"
    triggerAppearance={full ? 'input' : 'button'} triggerPlaceholder="Procurar um comando" keyboardShortcut={full ? 'j' : undefined}
    items={(full ? shortcuts : shortcuts.slice(0, 2)).map(item => ({ ...item, onSelect: () => navigate(item.href) }))} />
}

function ResultsPage({ compact = false }: { compact?: boolean }) {
  const [page, setPage] = useState(1)
  const pageSize = 2
  const first = (page - 1) * pageSize
  return <CmStack gap="md">
    <CmSummaryList items={orders.slice(first, first + pageSize)} />
    <CmPagination page={page} totalPages={orders.length / pageSize} onChange={setPage} mode={compact ? 'compact' : 'pages'}
      previousLabel="Anterior" nextLabel="Próxima" summary={compact ? `${first + 1}–${first + pageSize} de ${orders.length} pedidos` : undefined} />
  </CmStack>
}

function UserMenu({ full = false }: { full?: boolean }) {
  const navigate = useNavigate()
  return <CmUserMenu align="start" presentation={full ? 'slim' : 'default'} menuHeader={full ? 'always' : 'auto'}
    user={{ title: 'Marina Costa', subtitle: 'Operações', initials: 'MC' }}
    items={(full ? shortcuts : shortcuts.slice(0, 1)).map(item => ({ ...item, onSelect: () => navigate(item.href) }))} />
}

function SectionNavigation() {
  const [tab, setTab] = useState('Abertos')
  return <CmStack gap="md">
    <CmMenubar aria-label="Consulta rápida" items={['Abertos', 'Concluídos'].map(value =>
      ({ id: value, label: value, active: tab === value, onClick: () => setTab(value) }))} />
    <CmSummaryList items={orders.filter(item => tab === 'Abertos' ? item.value !== 'Entregue' : item.value === 'Entregue')} />
  </CmStack>
}

function RouteMenu({ expanded = false }: { expanded?: boolean }) {
  return <CmNavigationMenu linkComponent={RouterLink} items={expanded
    ? shortcuts.map(item => ({ href: item.href, label: <CmRow as="span" gap="xs" align="center">{item.icon}{item.label}</CmRow> }))
    : shortcuts.slice(0, 2)} />
}

function ViewPicker() {
  const [view, setView] = useState('quantidade')
  return <CmStack gap="sm" align="start">
    <CmSplitButton selected={view} onSelect={setView} options={[{ value: 'quantidade', label: 'Quantidade' }, { value: 'valor', label: 'Valor total' }]} />
    <CmText role="status">{view === 'quantidade' ? '6 pedidos' : 'R$ 12.450,00'}</CmText>
  </CmStack>
}

export const examples = withSource('navegacao/index.tsx', {
  CmBreadcrumb: {
    sections: [
      {
        title: 'Caminho no catálogo',
        demo: () => <CmBreadcrumb linkComponent={RouterLink} items={[{ label: 'Catálogo', href: '/app/componentes' }, { label: 'Breadcrumb' }]} />,
      },
      {
        title: 'Hierarquia de pedidos com ícone de início',
        description: 'Combine ícones e links do roteador para voltar a níveis anteriores do ERP.',
        demo: () => <CmBreadcrumb linkComponent={RouterLink} items={[
          { label: <CmRow as="span" gap="xs" align="center"><Home size={16} />Início</CmRow>, href: '/app/dashboard' },
          { label: 'ERP', href: '/app/dashboard/erp' }, { label: 'Pedidos', href: '/app/erp/pedidos' }, { label: 'Pedido 1048' },
        ]} />,
      },
    ],
  },
  CmButton: {
    source: 'navegacao/botoes.tsx',
    sections: buttonSections,
  },
  CmButtonGroup: {
    sections: [
      { title: 'Controles de quantidade', demo: QuantityButtons },
      {
        title: 'Filtros de situação agrupados',
        description: 'Agrupe filtros relacionados e indique a opção ativa também para o leitor de tela.',
        demo: () => <OrderFilters control="group" />,
      },
    ],
  },
  CmCommand: {
    sections: [
      { title: 'Busca por destino', demo: Commands },
      {
        title: 'Paleta com atalho e palavras associadas',
        description: 'Use Ctrl+J ou ⌘J para abrir a paleta. Busque por “visita” e confirme o destino com Enter.',
        demo: () => <Commands full />,
      },
    ],
  },
  CmContextMenu: {
    sections: [
      { title: 'Prioridade por menu contextual', demo: () => <QueueMenu contextual /> },
      {
        title: 'Atribuição do atendimento',
        description: 'Clique com o botão direito ou ative o botão de ações para priorizar o pedido e assumir o atendimento.',
        demo: () => <QueueMenu contextual full />,
      },
    ],
  },
  CmDropdownMenu: {
    sections: [
      { title: 'Menu de prioridades', demo: QueueMenu },
      {
        title: 'Menu do pedido com ações condicionais',
        description: 'Abra com a seta para baixo, escolha uma ação pelas setas e feche com Escape.',
        demo: () => <QueueMenu full />,
      },
    ],
  },
  CmLink: {
    sections: [
      { title: 'Link para clientes', demo: () => <AppLink href="/app/crm/clientes">Abrir clientes</AppLink> },
      {
        title: 'Destinos principais e secundários',
        description: 'Destaque o destino principal e mantenha a ação secundária como link de texto.',
        demo: () => <CmRow gap="sm" align="center" wrap><AppLink variant="button" tone="primary" href="/app/relatorios/financeiro">Ver relatório financeiro</AppLink><AppLink href="/app/financeiro/lancamentos">Conferir lançamentos</AppLink></CmRow>,
      },
    ],
  },
  CmMegaMenu: {
    sections: [
      {
        title: 'Atalhos de módulos',
        demo: () => <CmMegaMenu linkComponent={RouterLink} items={shortcuts.slice(0, 2)} />,
      },
      {
        title: 'Painel com grupos em duas colunas',
        description: 'Abra Áreas de trabalho para navegar por grupos de módulos e consultar suas descrições.',
        demo: () => <CmMegaMenu columns={2} linkComponent={RouterLink} items={[{ id: 'areas', label: 'Áreas de trabalho', groups }]} />,
      },
    ],
  },
  CmMegaMenuSearch: {
    sections: [
      {
        title: 'Busca na operação',
        demo: () => <CmMegaMenuSearch aria-label="Localizar área" placeholder="Localizar área" groups={groups.slice(0, 1)} linkComponent={RouterLink} />,
      },
      {
        title: 'Busca por atividade em vários módulos',
        description: 'Encontre páginas usando palavras associadas ao trabalho, como “visita” para Agenda técnica.',
        demo: () => <CmMegaMenuSearch aria-label="Pesquisar comandos da operação" placeholder="Buscar por visita, vendas ou contas" groups={groups} linkComponent={RouterLink} emptyMessage="Nenhum destino encontrado." />,
      },
    ],
  },
  CmMenubar: {
    sections: [
      { title: 'Pedidos abertos e concluídos', demo: SectionNavigation },
      {
        title: 'Filtros por situação com contador',
        description: 'O menu filtra os registros por situação e exibe a quantidade correspondente.',
        demo: () => <OrderFilters control="menu" />,
      },
    ],
  },
  CmNavigationMenu: {
    sections: [
      { title: 'Links de navegação', demo: RouteMenu },
      {
        title: 'Destinos identificados por ícones',
        description: 'Identifique destinos com ícones e navegue entre módulos sem recarregar o aplicativo.',
        demo: () => <RouteMenu expanded />,
      },
    ],
  },
  CmPagination: {
    sections: [
      { title: 'Páginas numeradas', demo: ResultsPage },
      {
        title: 'Controle compacto com intervalo de registros',
        description: 'A paginação compacta informa o intervalo exibido e permite percorrer os seis pedidos.',
        demo: () => <ResultsPage compact />,
      },
    ],
  },
  CmSplitButton: {
    sections: [
      { title: 'Escolha da métrica', demo: ViewPicker },
      {
        title: 'Filtros da fila de pedidos',
        description: 'Reúna as quatro situações em um seletor e atualize a lista de pedidos ao escolher uma delas.',
        demo: () => <OrderFilters control="split" />,
      },
    ],
  },
  CmUserMenu: {
    sections: [
      { title: 'Perfil com atalho para pedidos', demo: UserMenu },
      {
        title: 'Perfil compacto com atalhos da operação',
        description: 'A apresentação compacta exibe a conta no cabeçalho do menu e oferece atalhos da operação.',
        demo: () => <UserMenu full />,
      },
    ],
  },
})
