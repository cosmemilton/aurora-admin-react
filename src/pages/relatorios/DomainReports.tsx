import { useMemo } from 'react'
import { defineReport } from '@cosmemilton/report'
import { stockStatus, useErpInventory, type Product } from '../erp/data'
import { financeDate, financeStatus, useFinanceEntries, type FinanceEntry } from '../financeiro/data'
import {
  compareAppointments, displayDate, orderCode, statuses, useServiceOrders, type ServiceOrder,
} from '../servicos/data'
import { ReportPage } from './ReportPage'

const nameOrder = new Intl.Collator('pt-BR', { sensitivity: 'base', numeric: true })
const inventoryStatuses = ['Sem estoque', 'Estoque baixo', 'Disponível']
const financeLabels = { vencido: 'Vencido', pendente: 'Em aberto', entrada: 'Recebido', saida: 'Pago' }
const financeStatuses = Object.values(financeLabels)
const serviceStatuses = [...statuses]

type InventoryRow = Product & { missing: number; status: string }
type FinanceRow = FinanceEntry & { incoming: number | null; outgoing: number | null; status: string }

const inventoryDefinition = defineReport<InventoryRow>({
  slug: 'posicao-de-estoque',
  name: 'Posição de estoque',
  description: 'Veja os produtos com estoque baixo e quantas unidades faltam para atingir o mínimo de cada item.',
  columns: [
    { key: 'sku', header: 'SKU', width: '11%' },
    { key: 'name', header: 'Produto', width: '24%' },
    { key: 'category', header: 'Categoria', width: '15%' },
    { key: 'quantity', header: 'Saldo', format: 'integer', width: '9%' },
    { key: 'minimum', header: 'Mínimo', format: 'integer', noTotal: true, width: '9%' },
    { key: 'missing', header: 'A repor', format: 'integer', width: '12%' },
    { key: 'status', header: 'Situação', width: '20%' },
  ],
})

const financeDefinition = defineReport<FinanceRow>({
  slug: 'lancamentos-financeiros',
  name: 'Lançamentos financeiros',
  description: 'Confira entradas e saídas por vencimento, identifique valores em aberto e acompanhe as liquidações.',
  columns: [
    { key: 'dueDate', header: 'Vencimento', format: 'date', width: '12%' },
    { key: 'description', header: 'Lançamento', width: '22%' },
    { key: 'contact', header: 'Cliente ou fornecedor', width: '18%' },
    { key: 'incoming', header: 'Entradas', format: 'currency', width: '13%' },
    { key: 'outgoing', header: 'Saídas', format: 'currency', width: '13%' },
    { key: 'status', header: 'Situação', width: '10%' },
    { key: 'settledDate', header: 'Liquidação', format: 'date', width: '12%' },
  ],
})

const serviceDefinition = defineReport<ServiceOrder>({
  slug: 'ordens-por-tecnico',
  name: 'Ordens por técnico',
  description: 'Consulte os atendimentos de cada técnico em ordem de agendamento e identifique as ordens que aguardam atribuição.',
  columns: [
    { key: 'technician', header: 'Técnico', width: '16%', exportValue: (row) => row.technician || 'A definir' },
    { key: 'id', header: 'Ordem', width: '10%', exportValue: (row) => orderCode(row.id) },
    { key: 'client', header: 'Cliente', width: '17%' },
    { key: 'service', header: 'Serviço', width: '24%' },
    {
      key: 'appointment', header: 'Agendamento', width: '18%',
      exportValue: (row) => row.date ? [displayDate(row.date), row.time].filter(Boolean).join(' · ') : 'A agendar',
    },
    { key: 'status', header: 'Situação', width: '15%' },
  ],
})

const statusOf = (row: { status: string }) => row.status
const productKey = (row: InventoryRow) => row.sku
const entryKey = (row: FinanceRow) => row.id
const orderKey = (row: ServiceOrder) => row.id

export function InventoryReport() {
  const [products] = useErpInventory()
  const rows = useMemo(() => products.map((product) => ({
    ...product,
    missing: Math.max(0, product.minimum - product.quantity),
    status: stockStatus(product).label,
  })).sort((a, b) =>
    inventoryStatuses.indexOf(a.status) - inventoryStatuses.indexOf(b.status)
    || b.missing - a.missing
    || nameOrder.compare(a.name, b.name)
  ), [products])

  return (
    <ReportPage
      definition={inventoryDefinition} rows={rows} statusOptions={inventoryStatuses}
      statusOf={statusOf} rowKey={productKey}
    />
  )
}

export function FinanceReport() {
  const [entries] = useFinanceEntries()
  const today = financeDate()
  const rows = useMemo(() => entries.map((entry) => {
    const receivable = entry.kind === 'entrada'
    const status = financeStatus(entry, today)
    return {
      ...entry,
      incoming: receivable ? entry.cents / 100 : null,
      outgoing: receivable ? null : entry.cents / 100,
      status: financeLabels[status === 'liquidado' ? entry.kind : status],
    }
  }).sort((a, b) => a.dueDate.localeCompare(b.dueDate) || nameOrder.compare(a.description, b.description)), [entries, today])

  return (
    <ReportPage
      definition={financeDefinition} rows={rows} statusOptions={financeStatuses}
      statusOf={statusOf} rowKey={entryKey}
    />
  )
}

export function ServiceReport() {
  const [orders] = useServiceOrders()
  const rows = useMemo(() => [...orders].sort((a, b) =>
    nameOrder.compare(a.technician, b.technician) || compareAppointments(a, b)
  ), [orders])

  return (
    <ReportPage
      definition={serviceDefinition} rows={rows} statusOptions={serviceStatuses}
      statusOf={statusOf} rowKey={orderKey}
    />
  )
}
