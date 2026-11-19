import { CmBarChart, CmEmpty } from '@cosmemilton/ui/client'
import {
  CmBadge,
  CmCard,
  CmGridContainer,
  CmMetricCard,
  CmMetricGrid,
  CmPage,
  CmPageHeader,
  CmRow,
  CmSectionHeader,
  CmStack,
  CmText,
} from '@cosmemilton/ui/server'
import { ArrowDownLeft, ArrowRight, ArrowUpRight, CalendarClock, CircleAlert, Wallet } from '@cosmemilton/ui/icons'
import { AppLink } from '../../components/AppLink'
import {
  financeBalance, financeCompactMoney, financeDate, financeMoney, financeShortDate, financeStatus,
  sumFinance, useFinanceEntries,
} from './data'

export function FinanceDashboard() {
  const [entries] = useFinanceEntries()
  const today = financeDate()
  const pending = entries.filter((entry) => !entry.settledDate)
  const overdue = pending.filter((entry) => financeStatus(entry, today) === 'vencido')
  const upcoming = pending.filter((entry) => entry.dueDate >= today && entry.dueDate <= financeDate(14))
  const nextEntries = [...pending].sort((first, second) => first.dueDate.localeCompare(second.dueDate)).slice(0, 5)

  return (
    <CmPage as="section" fullWidth padding="none" gap="lg">
      <CmPageHeader layout="wrap"
        title="Financeiro"
        description="Acompanhe as contas a receber, os pagamentos e o saldo da operação."
        actions={
          <>
            <AppLink variant="button" href="/app/financeiro/fluxo-de-caixa">Ver fluxo de caixa</AppLink>
            <AppLink variant="button" tone="primary" href="/app/financeiro/lancamentos">
              Lançamentos <ArrowRight size={16} aria-hidden="true" />
            </AppLink>
          </>
        }
      />

      <CmMetricGrid label="Indicadores financeiros">
        <CmMetricCard title="Saldo realizado" value={financeMoney(financeBalance(entries))} description="Entradas menos saídas liquidadas" tone="primary" variant="gradient" icon={<Wallet size={19} />} />
        <CmMetricCard title="Contas a receber" value={financeMoney(sumFinance(pending, 'entrada'))} description="Recebimentos em aberto" tone="success" icon={<ArrowDownLeft size={19} />} />
        <CmMetricCard title="Contas a pagar" value={financeMoney(sumFinance(pending, 'saida'))} description="Pagamentos em aberto" tone="warning" icon={<ArrowUpRight size={19} />} />
        <CmMetricCard title="Lançamentos vencidos" value={overdue.length} description={`${financeMoney(overdue.reduce((total, entry) => total + entry.cents, 0))} em atraso`} tone="danger" icon={<CircleAlert size={19} />} />
      </CmMetricGrid>

      <CmGridContainer autoFit minColumnWidth="26rem">
        <CmCard bodyPadding="md" header={<CmSectionHeader title="Compromissos dos próximos 15 dias" description="Vencimentos a partir de hoje, sem incluir os atrasados." />}>
          <CmBarChart
            accessibleTableLabel="Compromissos dos próximos 15 dias"
            orientation="horizontal"
            height={160}
            data={[
              { label: 'A receber', value: sumFinance(upcoming, 'entrada'), tone: 'success' },
              { label: 'A pagar', value: sumFinance(upcoming, 'saida'), tone: 'warning' },
            ]}
            valueFormat={financeCompactMoney}
            tooltipFormat={(point) => `${point.label}: ${financeMoney(point.value)}`}
          />
        </CmCard>

        <CmCard bodyPadding="md" header={<CmSectionHeader title="Agenda de vencimentos" description="Os cinco lançamentos em aberto com vencimento mais próximo ou em atraso." />}>
          {nextEntries.length ? (
            <CmStack role="list" gap="md">
              {nextEntries.map(entry => (
                <CmRow key={entry.id} role="listitem" gap="sm" align="center" justify="between" wrap>
                  <CmStack gap="xs" minWidth={0} grow>
                    <CmText weight="bold" wrap="anywhere">{entry.contact}</CmText>
                    <CmRow align="center" wrap gap="xs">
                      <CmText size="sm" tone="muted">
                        {entry.kind === 'entrada' ? 'Receber' : 'Pagar'} até <CmText as="time" size="sm" tone="muted" dateTime={entry.dueDate}>{financeShortDate(entry.dueDate)}</CmText>
                      </CmText>
                      {financeStatus(entry, today) === 'vencido' && <CmBadge tone="danger">Vencido</CmBadge>}
                    </CmRow>
                  </CmStack>
                  <CmText whiteSpace="nowrap" weight="semibold">{financeMoney(entry.cents)}</CmText>
                </CmRow>
              ))}
            </CmStack>
          ) : (
            <CmEmpty title="Nenhum vencimento em aberto" icon={<CalendarClock size={22} />} />
          )}
        </CmCard>
      </CmGridContainer>
    </CmPage>
  )
}
