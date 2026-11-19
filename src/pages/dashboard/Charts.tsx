import { CmComparisonLineChart, type CmComparisonLineAxis } from '@cosmemilton/ui/client'
import { CmCard, CmDonutChart, CmGridContainer, CmText } from '@cosmemilton/ui/server'
import {
  dashboardPeriods,
  formatCurrency as currency,
  formatNumber as number,
  type DashboardPeriod,
} from './data'

const shortDate = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  timeZone: 'UTC',
})
const longDate = new Intl.DateTimeFormat('pt-BR', {
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
})

const reportingPeriods = {
  7: {
    revenueCeiling: 16000,
    orderCeiling: 100,
    sessions: 12480,
    revenueWeights: [6, 7, 5, 9, 8, 11, 12],
    orderWeights: [4, 6, 5, 7, 6, 8, 9],
    trafficShares: [40, 29, 19, 12],
  },
  30: {
    revenueCeiling: 60000,
    orderCeiling: 400,
    sessions: 48562,
    revenueWeights: [10, 17, 14, 23, 19, 29, 26, 35],
    orderWeights: [7, 11, 12, 16, 12, 19, 17, 23],
    trafficShares: [43, 29, 17, 11],
  },
  90: {
    revenueCeiling: 120000,
    orderCeiling: 1000,
    sessions: 142853,
    revenueWeights: [17, 23, 19, 25, 24, 27, 31, 38],
    orderWeights: [12, 13, 17, 15, 18, 21, 22, 24],
    trafficShares: [39, 28, 21, 12],
  },
}

const trafficSources = [
  { label: 'Direto', tone: 'primary' },
  { label: 'Busca orgânica', tone: 'primary-soft' },
  { label: 'Redes sociais', tone: 'success' },
  { label: 'Referências', tone: 'warning' },
] as const

function distribute(total: number, weights: number[]) {
  const weightSum = weights.reduce((sum, weight) => sum + weight, 0)
  let passedWeight = 0
  let allocated = 0

  return weights.map((weight) => {
    passedWeight += weight
    const nextAllocated = Math.round((total * passedWeight) / weightSum)
    const amount = nextAllocated - allocated
    allocated = nextAllocated
    return amount
  })
}

const compactCurrency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', notation: 'compact', maximumFractionDigits: 1 })
export function DashboardCharts({ days }: { days: DashboardPeriod }) {
  const { revenueCeiling, orderCeiling, revenueWeights, orderWeights, sessions, trafficShares } = reportingPeriods[days]
  const revenueAxis: CmComparisonLineAxis = {
    label: 'Receita', domain: [0, revenueCeiling], area: true, valueFormat: currency.format, tickFormat: compactCurrency.format,
  }
  const ordersAxis: CmComparisonLineAxis = {
    label: 'Pedidos', domain: [0, orderCeiling], tone: 'primary-soft', valueFormat: number.format,
  }
  const period = dashboardPeriods[days]
  const revenue = distribute(period.revenue, revenueWeights)
  const orders = distribute(period.orders, orderWeights)
  const points = revenue.map((amount, index) => {
    const day = 30 - (days - 1) + Math.round(index * (days - 1) / (revenue.length - 1))
    const date = new Date(Date.UTC(2026, 5, day))
    return { id: date.toISOString(), label: shortDate.format(date), description: longDate.format(date), left: amount, right: orders[index] }
  })
  const channelSessions = distribute(sessions, trafficShares)
  const channels = trafficSources.map((channel, index) => ({ ...channel, id: channel.label, value: channelSessions[index] }))

  return (
    <CmGridContainer as="section" id="analise" aria-label="Análise de desempenho" spacing="md"
      templateColumns={{ base: 'minmax(0, 1fr)', xl: 'minmax(0, 1.95fr) minmax(0, 1fr)' }}>
      <CmCard>
        <CmComparisonLineChart key={days} data={points} leftAxis={revenueAxis} rightAxis={ordersAxis}
          curve="smooth" xLabels="responsive" height={216} legendPosition="header"
          title={<CmText as="h2" size="md" weight="semibold" family="heading">Receita e pedidos</CmText>}
          description="Receita em reais e volume de pedidos" accessibleTableLabel="Receita e pedidos no período" />
      </CmCard>
      <CmCard>
        <CmDonutChart data={channels} valueFormat={number.format} totalLabel="sessões" variant="segmented" legendLayout="list"
          title={<CmText as="h2" size="md" weight="semibold" family="heading">Tráfego do site</CmText>}
          description="Sessões por canal de aquisição" accessibleTableLabel="Sessões e participação por canal" />
      </CmCard>
    </CmGridContainer>
  )
}
