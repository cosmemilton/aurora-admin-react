import {
  Boxes, CalendarDays, ChartNoAxesCombined, ClipboardList,
  ContactRound, Factory, FileBarChart, Handshake, Home, Landmark, LayoutDashboard,
  Layers3, Package, ReceiptText, ShoppingBag, UsersRound, Wallet, Wrench,
  type CmIconComponent,
} from '@cosmemilton/ui/icons'
import type { ComponentType } from 'react'
import { Overview } from './pages/dashboard/Overview'
import { CrmDashboard } from './pages/crm/CrmDashboard'
import { ClientsPage } from './pages/crm/ClientsPage'
import { OpportunitiesPage } from './pages/crm/OpportunitiesPage'
import { ErpDashboard } from './pages/erp/ErpDashboard'
import { OrdersPage } from './pages/erp/OrdersPage'
import { InventoryPage } from './pages/erp/InventoryPage'
import { FinanceDashboard } from './pages/financeiro/FinanceDashboard'
import { TransactionsPage } from './pages/financeiro/TransactionsPage'
import { CashFlowPage } from './pages/financeiro/CashFlowPage'
import { ServicesDashboard } from './pages/servicos/ServicesDashboard'
import { ServiceOrdersPage } from './pages/servicos/ServiceOrdersPage'
import { SchedulePage } from './pages/servicos/SchedulePage'
import { FinanceReport, InventoryReport, ServiceReport } from './pages/relatorios/DomainReports'
import { CatalogPage } from './pages/componentes/CatalogPage'
import { catalogPath, categories } from './pages/componentes/catalog'

type Page = {
  path: string
  label: string
  description: string
  icon: CmIconComponent
  component: ComponentType
}

type NavigationGroup = { label: string; icon: CmIconComponent; overviewPath?: string; pages: Page[] }

// Uma entrada aqui registra a rota, o item da barra lateral e o resultado da busca.
export const navigation: NavigationGroup[] = [
  {
    label: 'Dashboards', icon: LayoutDashboard, overviewPath: '/app/dashboard',
    pages: [
      { path: '/app/dashboard', label: 'Visão geral', description: 'Indicadores de toda a operação', icon: Home, component: Overview },
      { path: '/app/dashboard/crm', label: 'CRM', description: 'Clientes e funil comercial', icon: UsersRound, component: CrmDashboard },
      { path: '/app/dashboard/erp', label: 'ERP', description: 'Pedidos e posição do estoque', icon: Factory, component: ErpDashboard },
      { path: '/app/dashboard/financeiro', label: 'Financeiro', description: 'Recebimentos, pagamentos e saldo', icon: Landmark, component: FinanceDashboard },
      { path: '/app/dashboard/servicos', label: 'Ordens de serviço', description: 'Atendimentos e equipe em campo', icon: Wrench, component: ServicesDashboard },
    ],
  },
  {
    label: 'CRM', icon: ContactRound, overviewPath: '/app/dashboard/crm',
    pages: [
      { path: '/app/crm/clientes', label: 'Clientes', description: 'Cadastro e contatos de clientes', icon: UsersRound, component: ClientsPage },
      { path: '/app/crm/oportunidades', label: 'Oportunidades', description: 'Negociação e etapas do funil de vendas', icon: Handshake, component: OpportunitiesPage },
    ],
  },
  {
    label: 'ERP', icon: Boxes, overviewPath: '/app/dashboard/erp',
    pages: [
      { path: '/app/erp/pedidos', label: 'Pedidos', description: 'Pedidos de venda e expedição', icon: ShoppingBag, component: OrdersPage },
      { path: '/app/erp/estoque', label: 'Estoque', description: 'Produtos, saldos e movimentação', icon: Package, component: InventoryPage },
    ],
  },
  {
    label: 'Financeiro', icon: Wallet, overviewPath: '/app/dashboard/financeiro',
    pages: [
      { path: '/app/financeiro/lancamentos', label: 'Lançamentos', description: 'Contas a pagar e a receber', icon: ReceiptText, component: TransactionsPage },
      { path: '/app/financeiro/fluxo-de-caixa', label: 'Fluxo de caixa', description: 'Entradas, saídas e saldo', icon: ChartNoAxesCombined, component: CashFlowPage },
    ],
  },
  {
    label: 'Serviços', icon: Wrench, overviewPath: '/app/dashboard/servicos',
    pages: [
      { path: '/app/servicos/ordens', label: 'Ordens de serviço', description: 'Abertura e acompanhamento das OS', icon: ClipboardList, component: ServiceOrdersPage },
      { path: '/app/servicos/agenda', label: 'Agenda técnica', description: 'Visitas agendadas por técnico', icon: CalendarDays, component: SchedulePage },
    ],
  },
  {
    label: 'Relatórios', icon: FileBarChart,
    pages: [
      { path: '/app/relatorios/estoque', label: 'Posição de estoque', description: 'Saldos, mínimos e reposição por produto', icon: Package, component: InventoryReport },
      { path: '/app/relatorios/financeiro', label: 'Lançamentos financeiros', description: 'Vencimentos, entradas, saídas e liquidações', icon: ReceiptText, component: FinanceReport },
      { path: '/app/relatorios/servicos', label: 'Ordens por técnico', description: 'Equipe, agendamentos e situação das ordens', icon: ClipboardList, component: ServiceReport },
    ],
  },
  {
    label: 'Componentes', icon: Layers3, overviewPath: catalogPath,
    pages: [
      { path: catalogPath, label: 'Catálogo', description: 'Exemplos dos componentes da cm-ui', icon: Layers3, component: CatalogPage },
      ...categories.map(category => ({
        path: catalogPath + '/' + category.id, label: category.label, description: category.description,
        icon: category.icon, component: CatalogPage,
      })),
    ],
  },
]
