import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CalendarClock, CalendarPlus } from '@cosmemilton/ui/icons'
import { AppLink } from '../../components/AppLink'
import { CmListPanel, CmNativeInput, CmNativeSelect, CmPage, CmPageHeader, CmText } from '@cosmemilton/ui/server'
import { CmButton, CmDataTable, type CmDataTableColumn } from '@cosmemilton/ui/client'
import {
  compareAppointments,
  displayDate,
  localDate,
  orderCode,
  technicians,
  useServiceOrders,
  type ServiceOrder,
} from './data'
import { OrderEditor } from './OrderEditor'
import { orderDetailsColumns, orderStatusColumn } from './orderColumns'

export function SchedulePage() {
  const [orders, setOrders] = useServiceOrders()
  const [params, setParams] = useSearchParams()
  const [date, setDate] = useState(localDate)
  const [technician, setTechnician] = useState('')
  const appointments = orders
    .filter((order) => order.date && order.date === date && (!technician || order.technician === technician))
    .sort(compareAppointments)
  const eligible = orders.filter((order) => order.status !== 'Concluída')
  const nextToSchedule = eligible.find((order) => order.status === 'Aberta') ?? eligible[0]
  const selected = eligible.find((order) => String(order.id) === params.get('ordem'))
  const columns: CmDataTableColumn<ServiceOrder>[] = [
    { key: 'time', header: 'Horário', sortable: true, hideable: false, render: order => <CmText inline weight="bold">{order.time}</CmText> },
    ...orderDetailsColumns,
    orderStatusColumn,
    {
      key: 'id', header: 'Ordem', hideable: false, render: order => order.status === 'Concluída'
        ? <AppLink variant="default" tone="primary" href={`/app/servicos/ordens?ordem=${order.id}`}>
            {orderCode(order.id)}
          </AppLink>
        : <CmButton variant="link" tone="primary" size="sm" aria-label={`Reagendar ${orderCode(order.id)}`}
            onClick={() => setParams({ ordem: String(order.id) })}>Reagendar</CmButton>,
    },
  ]

  return (
    <CmPage as="section" fullWidth padding="none" gap="lg">
      <CmPageHeader layout="wrap"
        title="Agenda técnica"
        description="Distribua os atendimentos por técnico, data e horário."
        actions={
          <CmButton
            tone="primary"
            icon={<CalendarPlus size={16} />}
            disabled={!nextToSchedule}
            onClick={() => setParams({ ordem: String(nextToSchedule.id) })}
          >
            Agendar atendimento
          </CmButton>
        }
      />
      <CmListPanel title={date ? `Visitas de ${displayDate(date)}` : 'Selecione a data da visita'}
        description={<CmText inline tone="muted" aria-live="polite">{appointments.length} {appointments.length === 1 ? 'atendimento' : 'atendimentos'}</CmText>}
        actions={<CmButton variant="outline" size="sm" onClick={() => setDate(localDate())}>Hoje</CmButton>}
        filterLabel="Filtros da agenda técnica" filters={
          <>
            <CmNativeInput label="Data da agenda" type="date" id="schedule-date" value={date} onChange={event => setDate(event.target.value)} />
            <CmNativeSelect label="Técnico" id="schedule-technician" value={technician}
              onChange={event => setTechnician(event.target.value)} options={[
              { value: '', label: 'Toda a equipe' },
              ...technicians.map(name => ({ value: name, label: name })),
            ]} />
          </>
        }>
        <CmDataTable columns={columns} data={appointments} rowKey="id" tableKey="aurora.servicos.agenda" scrollAreaLabel="Agenda de atendimentos"
          tableMinWidth={670} pagination={false} emptyIcon={<CalendarClock size={24} aria-hidden="true" />}
          emptyTitle="Agenda livre" emptyDescription="Nenhuma visita para a data e o técnico selecionados." />
      </CmListPanel>
      {selected && (
        <OrderEditor
          key={selected.id}
          order={selected}
          orders={orders}
          setOrders={setOrders}
          schedule={{ date, technician }}
          onSave={(record) => {
            setDate(record.date)
            if (technician) setTechnician(record.technician)
          }}
          onClose={() => setParams({}, { replace: true })}
        />
      )}
    </CmPage>
  )
}
