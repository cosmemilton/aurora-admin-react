import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ClipboardList, Plus } from '@cosmemilton/ui/icons'
import { AppLink } from '../../components/AppLink'
import { CmListPanel, CmNativeInput, CmPage, CmPageHeader, CmText } from '@cosmemilton/ui/server'
import { CmButton, CmDataTable, type CmDataTableColumn } from '@cosmemilton/ui/client'
import { normalizeSearch } from '../../utils/normalizeSearch'
import { StatusFilter } from '../../components/StatusFilter'
import { displayDate, emptyOrder, orderCode, statusOptions, useServiceOrders, type ServiceOrder } from './data'
import { OrderEditor } from './OrderEditor'
import { orderDetailsColumns, orderStatusColumn } from './orderColumns'

export function ServiceOrdersPage() {
  const [orders, setOrders] = useServiceOrders()
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const searchInput = useRef<HTMLInputElement>(null)
  const status = statusOptions.find(option => option.value === params.get('situacao'))?.value ?? ''
  const selected = params.get('ordem')
  const editing = selected === 'nova' ? emptyOrder() : orders.find((order) => String(order.id) === selected)
  const query = normalizeSearch(search)
  const filtered = orders.filter(
    (order) =>
      (!status || order.status === status) &&
      [orderCode(order.id), order.client, order.service, order.technician].some((value) =>
        normalizeSearch(value).includes(query),
      ),
  )

  function setParam(name: string, value: string) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (value) next.set(name, value)
        else next.delete(name)
        return next
      },
      { replace: true },
    )
  }

  const columns: CmDataTableColumn<ServiceOrder>[] = [
    {
      key: 'id', header: 'Ordem', sortable: true, hideable: false, render: order => (
        <CmButton variant="link" tone="primary" size="sm" aria-label={`Editar ${orderCode(order.id)}`}
          onClick={() => setParam('ordem', String(order.id))}>
          {orderCode(order.id)}
        </CmButton>
      ),
    },
    ...orderDetailsColumns,
    {
      key: 'date', header: 'Agendamento', sortable: true, sortValue: order => `${order.date} ${order.time}`, render: order => order.date
        ? <CmText as="time" dateTime={`${order.date}T${order.time}`}>{displayDate(order.date)} · {order.time}</CmText>
        : <AppLink variant="default" tone="primary"
            aria-label={`Agendar ${orderCode(order.id)}`} href={`/app/servicos/agenda?ordem=${order.id}`}>Agendar</AppLink>,
    },
    orderStatusColumn,
  ]

  return (
    <CmPage as="section" fullWidth padding="none" gap="lg">
      <CmPageHeader layout="wrap"
        title="Ordens de serviço"
        description="Consulte os chamados e acompanhe cada atendimento até a conclusão."
        actions={
          <CmButton tone="primary" icon={<Plus size={16} />} onClick={() => setParam('ordem', 'nova')}>
            Nova ordem
          </CmButton>
        }
      />
      <CmListPanel title="Fila de atendimento"
        description={<CmText inline tone="muted" aria-live="polite">{filtered.length} de {orders.length} ordens</CmText>}
        filterLabel="Filtros de ordens de serviço" filters={
          <>
            <CmNativeInput label="Buscar ordem" id="service-search" type="search" ref={searchInput} placeholder="Número, cliente, serviço ou técnico"
              value={search} onChange={event => setSearch(event.target.value)} />
            <StatusFilter id="service-status" value={status} options={statusOptions}
              onChange={value => setParam('situacao', value)} />
          </>
        }>
        <CmDataTable columns={columns} data={filtered} rowKey="id" tableKey="aurora.servicos.ordens" scrollAreaLabel="Ordens de serviço"
          pagination={false} tableMinWidth={730} emptyIcon={<ClipboardList size={24} aria-hidden="true" />}
          emptyTitle="Nenhuma ordem encontrada" emptyDescription="Experimente outro termo ou situação."
          emptyActionLabel="Limpar filtros" onEmptyAction={() => {
            setSearch('')
            setParam('situacao', '')
            searchInput.current?.focus()
          }} />
      </CmListPanel>
      {editing && (
        <OrderEditor
          key={editing.id}
          order={editing}
          orders={orders}
          setOrders={setOrders}
          onClose={() => setParam('ordem', '')}
        />
      )}
    </CmPage>
  )
}
