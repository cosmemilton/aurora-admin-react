import { useState } from 'react'
import { CmDataTable, CmLineChart, type CmDataTableColumn } from '@cosmemilton/ui/client'
import {
  CmCard,
  CmGridContainer,
  CmListPanel,
  CmMetricCard,
  CmMetricGrid,
  CmNativeSelect,
  CmPage,
  CmPageHeader,
  CmSectionHeader,
  CmStack,
  CmSummaryList,
  CmText,
} from '@cosmemilton/ui/server'
import { ArrowDownLeft, ArrowUpRight, ChartNoAxesCombined, Wallet } from '@cosmemilton/ui/icons'
import { AppLink } from '../../components/AppLink'
import {
  financeBalance, financeCompactMoney, financeDate, financeDateLabel, financeMoney, financeShortDate,
  sumFinance, useFinanceEntries, type FinanceEntry,
} from './data'

function makeForecast(pending: FinanceEntry[], realized: number, days: number) {
  const weeks = []
  let balance = realized

  for (let offset = 0; offset < days; offset += 7) {
    const start = financeDate(offset)
    const end = financeDate(Math.min(offset + 6, days - 1))
    const due = pending.filter((entry) => entry.dueDate <= end && (offset === 0 || entry.dueDate >= start))
    const inflow = sumFinance(due, 'entrada')
    const outflow = sumFinance(due, 'saida')
    const opening = balance
    balance += inflow - outflow
    weeks.push({ start, end, inflow, outflow, opening, balance })
  }

  return weeks
}

type ForecastWeek = ReturnType<typeof makeForecast>[number]

const forecastColumns: CmDataTableColumn<ForecastWeek>[] = [
  {
    key: 'start', header: 'Semana', render: week => (
      <>
        <CmText as="time" dateTime={week.start}>{financeShortDate(week.start)}</CmText>
        {' a '}
        <CmText as="time" dateTime={week.end}>{financeShortDate(week.end)}</CmText>
      </>
    ),
  },
  { key: 'opening', header: 'Saldo inicial', align: 'right', render: week => financeMoney(week.opening) },
  { key: 'inflow', header: 'Entradas previstas', align: 'right', render: week => financeMoney(week.inflow) },
  { key: 'outflow', header: 'Saídas previstas', align: 'right', render: week => financeMoney(week.outflow) },
  { key: 'balance', header: 'Saldo final', align: 'right', render: week => <CmText inline weight="bold" whiteSpace="nowrap">{financeMoney(week.balance)}</CmText> },
]

export function CashFlowPage() {
  const [entries] = useFinanceEntries()
  const [days, setDays] = useState(30)
  const realized = financeBalance(entries)
  const today = financeDate()
  const end = financeDate(days - 1)
  const pending = entries.filter((entry) => !entry.settledDate)
  const overdue = pending.filter((entry) => entry.dueDate < today)
  const included = pending.filter((entry) => entry.dueDate <= end)
  const inflow = sumFinance(included, 'entrada')
  const outflow = sumFinance(included, 'saida')
  const forecast = makeForecast(pending, realized, days)
  const lowest = forecast.reduce((low, week) => week.balance < low.balance ? week : low, forecast[0])

  return (
    <CmPage as="section" fullWidth padding="none" gap="lg">
      <CmPageHeader layout="wrap"
        title="Fluxo de caixa"
        description="Veja o saldo acumulado se os recebimentos e pagamentos em aberto forem liquidados no vencimento."
        actions={<AppLink variant="button" href="/app/financeiro/lancamentos">Ver lançamentos</AppLink>}
      />

      <CmMetricGrid label="Indicadores de fluxo de caixa">
        <CmMetricCard title="Saldo realizado" value={financeMoney(realized)} description="Movimentações já liquidadas" icon={<Wallet size={19} />} />
        <CmMetricCard title="Entradas previstas" value={financeMoney(inflow)} description={`No horizonte de ${days} dias`} tone="success" icon={<ArrowDownLeft size={19} />} />
        <CmMetricCard title="Saídas previstas" value={financeMoney(outflow)} description={`No horizonte de ${days} dias`} tone="warning" icon={<ArrowUpRight size={19} />} />
        <CmMetricCard title="Saldo ao fim do período" value={financeMoney(realized + inflow - outflow)} description={`Projeção em ${financeDateLabel(end)}`} tone="primary" variant="gradient" icon={<ChartNoAxesCombined size={19} />} />
      </CmMetricGrid>

      <CmGridContainer autoFit minColumnWidth="26rem">
        <CmCard bodyPadding="md" header={<CmSectionHeader title="Evolução do saldo previsto" description="Saldo no fim de cada semana, com os lançamentos em atraso na primeira semana." />}>
          <CmLineChart
            accessibleTableLabel="Evolução do saldo previsto"
            data={forecast.map((week) => ({ label: financeShortDate(week.end), value: week.balance }))}
            valueFormat={financeCompactMoney}
            tooltipFormat={(point) => `${point.label}: ${financeMoney(point.value)}`}
            height={210}
          />
        </CmCard>

        <CmCard bodyPadding="md" header={<CmSectionHeader title="Detalhes da projeção" />}>
          <CmStack gap="md">
            <CmNativeSelect label="Horizonte da projeção" id="finance-projection-horizon" value={days}
              onChange={event => setDays(Number(event.target.value))}
              options={[30, 60, 90].map(value => ({ value: String(value), label: `Próximos ${value} dias` }))} />

            <CmSummaryList items={[
              { label: 'Menor saldo semanal', value: <CmStack gap="xs"><CmText weight="bold">{financeMoney(lowest.balance)}</CmText><CmText size="sm" tone="muted">Em {financeDateLabel(lowest.end)}</CmText></CmStack> },
              { label: 'Contas vencidas a receber', value: financeMoney(sumFinance(overdue, 'entrada')) },
              { label: 'Contas vencidas a pagar', value: financeMoney(sumFinance(overdue, 'saida')) },
            ]} />
          </CmStack>
        </CmCard>
      </CmGridContainer>

      <CmListPanel title="Movimentação semanal" description="Valores previstos pela data de vencimento.">
        <CmDataTable columns={forecastColumns} data={forecast} rowKey="start"
          pagination={false} scrollAreaLabel="Projeção semanal do fluxo de caixa" tableMinWidth={620} />
      </CmListPanel>
    </CmPage>
  )
}
