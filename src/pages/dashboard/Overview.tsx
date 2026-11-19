import { useState } from 'react'
import { CmButton, CmProgress, useCmToast } from '@cosmemilton/ui/client'
import {
  CmPageHeader,
  CmMetricGrid,
  CmCard, CmGridContainer, CmIconBadge, CmMetricCard, CmNativeSelect, CmPage, CmRow, CmSectionHeader, CmStack, CmText,
} from '@cosmemilton/ui/server'
import {
  ArrowUpRight,
  ClipboardList,
  Download,
  ReceiptText,
  ShoppingBag,
  Sparkles,
  Target,
  UsersRound,
  Wallet,
} from '@cosmemilton/ui/icons'
import { DashboardCharts } from './Charts'
import { AppLink } from '../../components/AppLink'
import { Operations } from './Operations'
import {
  dashboardPeriods,
  exportDashboardMetrics,
  formatCurrency,
  formatNumber,
  getDashboardMetrics,
  periodOptions,
  type DashboardPeriod,
} from './data'

const metricIcons = { revenue: Wallet, users: UsersRound, orders: ShoppingBag, conversion: Target }

const shortcuts = [
  { to: '/app/crm/oportunidades', title: 'Oportunidades', area: 'CRM', icon: Target, tone: 'primary' },
  { to: '/app/erp/pedidos', title: 'Pedidos', area: 'ERP', icon: ShoppingBag, tone: 'success' },
  {
    to: '/app/financeiro/lancamentos',
    title: 'Lançamentos',
    area: 'Financeiro',
    icon: ReceiptText,
    tone: 'info',
  },
  {
    to: '/app/servicos/ordens',
    title: 'Ordens de serviço',
    area: 'Serviços',
    icon: ClipboardList,
    tone: 'warning',
  },
] as const

function RevenueGoal({ days }: { days: DashboardPeriod }) {
  const { revenue, goal } = dashboardPeriods[days]

  return (
    <CmCard
      variant="gradient"
      tone="primary"
      pattern="orbits"
      padding="lg"
      role="region"
      aria-labelledby="overview-goal-title"
      aside={
        <CmStack gap="sm">
          <CmProgress tone="inherit" label="Meta de receita" value={revenue} max={goal} showValue />
          <CmText size="xs" tone="inherit">{formatCurrency.format(revenue)} de {formatCurrency.format(goal)}</CmText>
        </CmStack>
      }
    >
      <CmStack gap="xs">
        <CmRow align="center" gap="xs">
          <Sparkles size={15} aria-hidden="true" />
          <CmText size="xs" weight="semibold" tone="inherit">Destaque do período</CmText>
        </CmRow>
        <CmText as="h2" id="overview-goal-title" size="3xl" weight="extrabold" tracking="tight" family="heading" tone="inherit">
          Meta de receita ao alcance
        </CmText>
        <CmText tone="inherit">Faltam {formatCurrency.format(goal - revenue)} para atingir a meta.</CmText>
      </CmStack>
    </CmCard>
  )
}

function QuickLinks() {
  return (
    <CmStack as="section" gap="md" aria-label="Acesso rápido">
      <CmSectionHeader title="Acesso rápido" />
      <CmGridContainer columns={{ base: 1, sm: 2, xl: 4 }} spacing="md">
        {shortcuts.map(({ to, title, area, icon: Icon, tone }) => (
          <AppLink key={to} href={to} variant="card">
            <CmRow align="center" fullWidth gap="sm">
              <CmIconBadge icon={<Icon size={18} />} tone={tone} aria-hidden="true" />
              <CmStack grow minWidth={0} gap="none">
                <CmText weight="semibold" wrap="anywhere">{title}</CmText>
                <CmText size="xs" tone="muted">{area}</CmText>
              </CmStack>
              <ArrowUpRight size={15} aria-hidden="true" />
            </CmRow>
          </AppLink>
        ))}
      </CmGridContainer>
    </CmStack>
  )
}

export function Overview() {
  const [days, setDays] = useState<DashboardPeriod>(30)
  const { toast } = useCmToast()
  const { interval } = dashboardPeriods[days]

  function downloadMetrics() {
    try {
      exportDashboardMetrics(days)
      toast('Download dos indicadores em CSV iniciado.', { tone: 'success' })
    } catch {
      toast('Falha ao gerar o CSV. Tente exportar novamente.', { tone: 'danger' })
    }
  }

  return (
    <CmPage as="section" fullWidth padding="none" gap="lg" id="visao-geral">
      <CmPageHeader layout="wrap"
        title="Visão geral"
        description={`Desempenho da operação · ${interval}`}
        actions={
          <CmRow align="end" gap="sm" wrap>
            <CmNativeSelect id="overview-period" label="Período do dashboard" value={String(days)} options={periodOptions}
              onChange={event => setDays(Number(event.target.value) as DashboardPeriod)} />
            <CmButton
              tone="primary"
              icon={<Download size={16} aria-hidden="true" />}
              onClick={downloadMetrics}
            >
              Exportar CSV
            </CmButton>
          </CmRow>
        }
      />

      <RevenueGoal days={days} />

      <CmMetricGrid label="Indicadores principais" aria-live="polite">
        {getDashboardMetrics(days).map(({ id, label, value, trend, unit, tone }) => {
          const Icon = metricIcons[id]

          return (
            <CmMetricCard
              key={id}
              title={label}
              value={value}
              tone={tone}
              variant="gradient"
              icon={<Icon size={18} aria-hidden="true" />}
              trend={{
                value: trend,
                formattedValue: `${formatNumber.format(Math.abs(trend))}${unit}`,
                label: 'vs. período anterior',
              }}
            />
          )
        })}
      </CmMetricGrid>

      <DashboardCharts days={days} />
      <QuickLinks />
      <Operations />
    </CmPage>
  )
}
