import { useCallback, useId, useMemo, useRef, useState, type FormEvent } from 'react'
import { ClipboardList } from '@cosmemilton/ui/icons'
import { CmDataTable, CmDialog, CmFormActions, CmRadioGroup, useCmToast } from '@cosmemilton/ui/client'
import { CmForm, CmListPanel, CmNativeInput, CmPage, CmPageHeader, CmStack, CmText } from '@cosmemilton/ui/server'
import { normalizeSearch } from '../../utils/normalizeSearch'
import { StatusFilter } from '../../components/StatusFilter'
import {
  orderStatuses,
  statusOptions,
  useErpOrders,
  type Order,
  type OrderStatus,
} from './data'
import { OrderDetails, orderColumns } from './OrderTable'

export function OrdersPage() {
  const [orders, setOrders] = useErpOrders()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [selectedId, setSelectedId] = useState<string>()
  const [editing, setEditing] = useState(false)
  const [page, setPage] = useState(1)
  const [draftStatus, setDraftStatus] = useState<OrderStatus>('pending')
  const { toast } = useCmToast()
  const formId = useId()
  const searchInput = useRef<HTMLInputElement>(null)
  const selected = orders.find((order) => order.id === selectedId)
  const query = normalizeSearch(search)
  const visibleOrders = orders.filter(
    (order) =>
      (filter === 'all' || order.status === filter) &&
      normalizeSearch(`#${order.id} ${order.customer}`).includes(query),
  )

  const selectOrder = useCallback((order: Order) => {
    setSelectedId(order.id)
    requestAnimationFrame(() => document.getElementById(`erp-detail-${order.id}`)?.focus())
  }, [])
  const columns = useMemo(() => orderColumns(selectOrder), [selectOrder])

  function closeDetails() {
    setSelectedId(undefined)
    requestAnimationFrame(() => {
      const trigger = document.getElementById(`erp-order-${selectedId}`) ?? searchInput.current
      trigger?.focus()
    })
  }

  function saveStatus(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selected || selected.status === draftStatus) return

    setOrders((current) =>
      current.map((order) => (order.id === selected.id ? { ...order, status: draftStatus } : order)),
    )
    toast(`Pedido #${selected.id} atualizado para ${orderStatuses[draftStatus].label.toLowerCase()}.`, { tone: 'success' })
    setEditing(false)
    if (filter !== 'all' && filter !== draftStatus) {
      resetView()
      requestAnimationFrame(() => searchInput.current?.focus())
    } else {
      closeDetails()
    }
  }

  function resetView() {
    setSelectedId(undefined)
    setPage(1)
  }

  return (
    <CmPage as="section" fullWidth padding="none" gap="lg">
      <CmPageHeader layout="wrap"
        title="Pedidos"
        description="Consulte os pedidos de venda e acompanhe cada etapa da entrega."
      />
      <CmListPanel
        title="Pedidos de venda"
        description={<CmText inline tone="muted" aria-live="polite">
          {visibleOrders.length} {visibleOrders.length === 1 ? 'pedido encontrado' : 'pedidos encontrados'}
        </CmText>}
        filterLabel="Filtros de pedidos"
        filters={<>
          <CmNativeInput label="Buscar pedidos" id="erp-order-search" ref={searchInput} type="search" placeholder="Número ou cliente"
            value={search} onChange={event => {
              setSearch(event.target.value)
              resetView()
            }} />
          <StatusFilter id="erp-order-status" value={filter} allValue="all"
            onChange={value => {
              setFilter(value)
              resetView()
            }} options={statusOptions} />
        </>}
      >
        <CmDataTable columns={columns} data={visibleOrders} rowKey="id" tableKey="aurora.erp.pedidos"
          defaultSortKey="id" defaultSortDirection="desc"
          page={page} onPageChange={next => {
            setPage(next)
            setSelectedId(undefined)
          }}
          selectedRowKey={selectedId} onRowClick={selectOrder} detailPanelEnabled={Boolean(selectedId)}
          detailPanelWidth="min(38%, 26rem)" renderSelectedRowDetail={order => (
            <OrderDetails order={order} onClose={closeDetails} onEdit={() => {
              setDraftStatus(order.status)
              setEditing(true)
            }} />
          )}
          scrollAreaLabel="Pedidos de venda" tableMinWidth={530} emptyTitle="Nenhum pedido encontrado"
          emptyDescription="Busque outro cliente, número ou status." emptyIcon={<ClipboardList aria-hidden="true" />}
          emptyActionLabel="Limpar filtros" onEmptyAction={() => {
            setSearch('')
            setFilter('all')
            resetView()
            searchInput.current?.focus()
          }} />
      </CmListPanel>

      <CmDialog
        open={editing && Boolean(selected)}
        title={`Alterar status do pedido #${selected?.id ?? ''}`}
        description={selected?.customer}
        onClose={() => setEditing(false)}
        size="md"
        footer={selected && (
          <CmFormActions formId={formId} onCancel={() => setEditing(false)} cancelLabel="Fechar"
            submitLabel="Salvar status" submitDisabled={draftStatus === selected.status} />
        )}
      >
        {selected && (
          <CmForm id={formId} onSubmit={saveStatus} gap="md" surface="plain">
            <CmStack role="group" gap="sm" aria-labelledby={`${formId}-status-label`}>
              <CmText id={`${formId}-status-label`} weight="semibold" spacing="compact">
                Alterar status
              </CmText>
              <CmRadioGroup
                name={`${formId}-status`}
                value={draftStatus}
                options={statusOptions}
                onChange={(value) => setDraftStatus(value as OrderStatus)}
              />
            </CmStack>
          </CmForm>
        )}
      </CmDialog>
    </CmPage>
  )
}
