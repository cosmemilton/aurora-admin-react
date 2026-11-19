import { useMemo, useRef, useState } from 'react'
import { CmButton, CmDataTable, useCmToast, type CmDataTableColumn } from '@cosmemilton/ui/client'
import { CmBadge, CmListPanel, CmNativeInput, CmNativeSelect, CmPage, CmPageHeader, CmStack, CmText } from '@cosmemilton/ui/server'
import { FileText, Plus } from '@cosmemilton/ui/icons'
import { AppLink } from '../../components/AppLink'
import { StatusFilter } from '../../components/StatusFilter'
import { normalizeSearch } from '../../utils/normalizeSearch'
import { entryKindLabels, financeDate, financeDateLabel, financeMoney, financeStatus, useFinanceEntries, type FinanceEntry } from './data'
import { SettlementConfirmation } from './SettlementConfirmation'
import { TransactionForm } from './TransactionForm'

const allEntries = { query: '', kind: 'todas', status: 'todos' }
const statusOptions = [
  { value: 'pendente', label: 'Em aberto' },
  { value: 'vencido', label: 'Vencido' },
  { value: 'liquidado', label: 'Liquidado' },
]

function EntryStatus({ entry }: { entry: FinanceEntry }) {
  const status = financeStatus(entry)
  if (status === 'vencido') return <CmBadge tone="danger">Vencido</CmBadge>
  if (status === 'pendente') return <CmBadge tone="warning">Em aberto</CmBadge>
  return <CmBadge tone="success">{entry.kind === 'entrada' ? 'Recebido' : 'Pago'}</CmBadge>
}

export function TransactionsPage() {
  const [entries, setEntries] = useFinanceEntries()
  const [filters, setFilters] = useState(allEntries)
  const [page, setPage] = useState(1)
  const [formOpen, setFormOpen] = useState(false)
  const [pending, setPending] = useState<{ id: string; requestKey: number } | null>(null)
  const settleTrigger = useRef<HTMLButtonElement | null>(null)
  const searchInput = useRef<HTMLInputElement>(null)
  const { toast } = useCmToast()
  const settling = pending && entries.find(entry => entry.id === pending.id && !entry.settledDate)

  const today = financeDate()
  const visibleEntries = useMemo(() => {
    const terms = normalizeSearch(filters.query).split(/\s+/).filter(Boolean)
    return entries.filter(entry => {
      const text = normalizeSearch(`${entry.description} ${entry.contact} ${entry.category}`)
      return terms.every(term => text.includes(term))
        && (filters.kind === 'todas' || filters.kind === entry.kind)
        && (filters.status === 'todos' || filters.status === financeStatus(entry, today))
    })
  }, [entries, filters, today])

  const columns = useMemo<CmDataTableColumn<FinanceEntry>[]>(() => [
    {
      key: 'description', header: 'Lançamento', sortable: true, hideable: false, render: entry => (
        <CmStack gap="xs">
          <CmText weight="bold">{entry.description}</CmText>
          <CmText size="sm" tone="muted">{entry.contact} · {entry.category}</CmText>
        </CmStack>
      ),
    },
    {
      key: 'kind', header: 'Tipo', sortable: true, sortValue: entry => entryKindLabels[entry.kind], render: entry => (
        <CmBadge tone={entry.kind === 'entrada' ? 'success' : 'info'}>{entryKindLabels[entry.kind]}</CmBadge>
      ),
    },
    {
      key: 'dueDate', header: 'Vencimento', sortable: true,
      render: entry => <CmText as="time" whiteSpace="nowrap" dateTime={entry.dueDate}>{financeDateLabel(entry.dueDate)}</CmText>,
    },
    {
      key: 'cents', header: 'Valor', align: 'right', sortable: true,
      render: entry => <CmText inline weight="bold" whiteSpace="nowrap">{financeMoney(entry.cents)}</CmText>,
    },
    { key: 'status', header: 'Situação', render: entry => <EntryStatus entry={entry} /> },
    {
      key: 'settledDate', header: 'Liquidação', align: 'right', hideable: false,
      render: entry => {
        if (entry.settledDate) return <CmText as="time" dateTime={entry.settledDate}>{financeDateLabel(entry.settledDate)}</CmText>
        const action = entry.kind === 'entrada' ? 'Registrar recebimento' : 'Registrar pagamento'
        return (
          <CmButton size="sm" variant="outline" presentation="tableAction" aria-label={`${action} de ${entry.contact}`}
            onClick={event => {
              settleTrigger.current = event.currentTarget
              setPending({ id: entry.id, requestKey: event.timeStamp })
            }}>
            {action}
          </CmButton>
        )
      },
    },
  ], [])

  function updateFilters(change: Partial<typeof allEntries>) {
    setPending(null)
    setFilters(current => ({ ...current, ...change }))
    setPage(1)
  }

  function addEntry(entry: FinanceEntry) {
    setEntries(current => [entry, ...current])
    updateFilters(allEntries)
    setFormOpen(false)
    toast(`Lançamento “${entry.description}” registrado.`, { tone: 'success' })
  }

  function closeSettlement() {
    const trigger = settleTrigger.current
    setPending(null)
    requestAnimationFrame(() => {
      const target = trigger?.isConnected ? trigger : searchInput.current
      target?.focus({ preventScroll: true })
    })
  }

  function settleEntry() {
    if (!settling) return
    const settledDate = financeDate()
    setEntries(current => current.map(entry => (
      entry.id === settling.id && !entry.settledDate ? { ...entry, settledDate } : entry
    )))
    if (filters.status !== 'todos') setPage(1)
    closeSettlement()
    const operation = settling.kind === 'entrada' ? 'Recebimento' : 'Pagamento'
    toast(`${operation} de ${financeMoney(settling.cents)} registrado.`, { tone: 'success' })
  }

  return (
    <CmPage as="section" fullWidth padding="none" gap="lg">
      <CmPageHeader layout="wrap"
        title="Lançamentos"
        description="Cadastre contas a receber ou a pagar e registre a liquidação quando o dinheiro entrar ou sair."
        actions={<>
          <AppLink variant="button" href="/app/dashboard/financeiro">Visão financeira</AppLink>
          <CmButton tone="primary" icon={<Plus size={16} aria-hidden="true" />} onClick={() => {
            setPending(null)
            setFormOpen(true)
          }}>
            Novo lançamento
          </CmButton>
        </>}
      />

      <CmListPanel title="Contas a receber e a pagar"
        description={<CmText inline tone="muted" aria-live="polite">{visibleEntries.length} de {entries.length} lançamentos</CmText>}
        filterLabel="Filtros de lançamentos"
        filters={<>
          <CmNativeInput label="Buscar lançamento" ref={searchInput} id="finance-search" type="search" placeholder="Descrição, contato, categoria"
            value={filters.query} onChange={event => updateFilters({ query: event.target.value })} />
          <CmNativeSelect label="Tipo" id="finance-kind-filter" value={filters.kind} onChange={event => updateFilters({ kind: event.target.value })} options={[
            { value: 'todas', label: 'Todos os tipos' },
            ...Object.entries(entryKindLabels).map(([value, label]) => ({ value, label })),
          ]} />
          <StatusFilter id="finance-status-filter" value={filters.status} options={statusOptions}
            allValue="todos" onChange={status => updateFilters({ status })} />
        </>}>
        <CmDataTable columns={columns} data={visibleEntries} rowKey="id" scrollAreaLabel="Lançamentos financeiros"
          tableKey="aurora.financeiro.lancamentos" defaultSortKey="dueDate" defaultSortDirection="desc" onSortChange={() => setPending(null)}
          tableMinWidth={880} defaultRowsPerPage={20} page={page} onPageChange={nextPage => {
            setPending(null)
            setPage(nextPage)
          }}
          emptyIcon={<FileText size={22} aria-hidden="true" />} emptyTitle="Nenhum lançamento encontrado"
          emptyDescription="Ajuste a busca ou os filtros para ver outros lançamentos."
          emptyActionLabel="Limpar filtros" onEmptyAction={() => updateFilters(allEntries)} />
      </CmListPanel>

      <TransactionForm open={formOpen} onSave={addEntry} onClose={() => setFormOpen(false)} />
      {pending && settling && <SettlementConfirmation key={pending.requestKey} entry={settling} onConfirm={settleEntry} onCancel={closeSettlement} />}
    </CmPage>
  )
}
