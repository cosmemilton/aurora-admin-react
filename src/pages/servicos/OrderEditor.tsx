import { useId, useRef, useState, type Dispatch, type FormEvent, type SetStateAction } from 'react'
import { CmDialog, CmFormActions, useCmToast } from '@cosmemilton/ui/client'
import { CmForm, CmNativeInput, CmNativeSelect } from '@cosmemilton/ui/server'
import { localDate, orderCode, statusOptions, statuses, technicians, type ServiceOrder } from './data'

type Props = {
  order: ServiceOrder
  orders: ServiceOrder[]
  setOrders: Dispatch<SetStateAction<ServiceOrder[]>>
  onClose: () => void
  onSave?: (record: ServiceOrder) => void
  schedule?: { date: string; technician: string }
}

export function OrderEditor({ order, orders, setOrders, onClose, onSave, schedule }: Props) {
  function initialDraft(selected: ServiceOrder) {
    if (!schedule) return selected
    return {
      ...selected,
      status: selected.status === 'Aberta' ? ('Agendada' as const) : selected.status,
      date: selected.date || schedule.date || localDate(),
      technician: selected.technician || schedule.technician || technicians[0],
    }
  }

  const [draft, setDraft] = useState(() => initialDraft(order))
  const [invalidField, setInvalidField] = useState<keyof ServiceOrder | null>(null)
  const formId = useId()
  const serviceInput = useRef<HTMLInputElement>(null)
  const orderSelect = useRef<HTMLSelectElement>(null)
  const { toast } = useCmToast()
  const hasAppointment = draft.status !== 'Aberta'
  const isNew = draft.id === 0
  const title = schedule ? 'Agendar atendimento' : isNew ? 'Nova ordem de serviço' : `Editar ${orderCode(draft.id)}`

  function update(fields: Partial<ServiceOrder>) {
    setDraft((previous) => ({ ...previous, ...fields }))
    if (invalidField && (invalidField in fields || 'status' in fields)) setInvalidField(null)
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    function requestCorrection(field: keyof ServiceOrder, message: string) {
      setInvalidField(field)
      const input = form.elements.namedItem(field)
      if (input instanceof HTMLElement) input.focus()
      toast(message, { tone: 'danger' })
    }
    const record = {
      ...draft,
      client: draft.client.trim(),
      service: draft.service.trim(),
    }
    if (!record.service) return requestCorrection('service', 'Informe o serviço solicitado.')
    if (!record.client) return requestCorrection('client', 'Informe o cliente.')
    if (hasAppointment) {
      if (!record.technician) return requestCorrection('technician', 'Escolha o técnico responsável.')
      const dateInput = form.elements.namedItem('date') as HTMLInputElement
      if (!dateInput.validity.valid) return requestCorrection('date', 'Informe uma data de visita válida.')
      if (!record.time) return requestCorrection('time', 'Informe o horário da visita.')
      if (
        orders.some(
          (entry) =>
            entry.id !== record.id &&
            entry.technician === record.technician &&
            entry.date === record.date &&
            entry.time === record.time,
        )
      ) {
        return requestCorrection('time', 'Este técnico já tem um atendimento nesse horário. Escolha outro horário ou técnico.')
      }
    } else {
      record.date = ''
      record.time = ''
      record.technician = ''
    }
    setOrders((previous) =>
      isNew
        ? [
            {
              ...record,
              id: Math.max(1000, ...previous.map((entry) => entry.id)) + 1,
            },
            ...previous,
          ]
        : previous.map((entry) => (entry.id === record.id ? record : entry)),
    )
    onSave?.(record)
    onClose()
    toast(schedule ? 'Agendamento salvo.' : isNew ? 'Ordem de serviço criada.' : 'Ordem de serviço atualizada.', { tone: 'success' })
  }

  return (
    <CmDialog
      open
      onClose={onClose}
      title={title}
      size="lg"
      initialFocusRef={schedule ? orderSelect : serviceInput}
      footer={
        <CmFormActions formId={formId} onCancel={onClose}
          submitLabel={schedule ? 'Salvar agendamento' : 'Salvar ordem'} />
      }
    >
      <CmForm id={formId} onSubmit={save} noValidate surface="plain" layout="grid" columns={{ base: 1, sm: 2 }} gap="md">
        {schedule && (
          <CmNativeSelect label="Ordem de serviço" id={`${formId}-order`} ref={orderSelect} value={draft.id}
            options={orders.filter(entry => entry.status !== 'Concluída').map(entry => ({
              value: String(entry.id), label: `${orderCode(entry.id)} · ${entry.service}`,
            }))}
            onChange={event => {
              const selected = orders.find(entry => entry.id === Number(event.target.value))
              if (selected) {
                setDraft(initialDraft(selected))
                setInvalidField(null)
              }
            }} />
        )}
        {!schedule && (
          <>
            <CmNativeInput label="Serviço solicitado" id={`${formId}-service`} name="service" ref={serviceInput} value={draft.service} required maxLength={120}
              aria-invalid={invalidField === 'service'} onChange={event => update({ service: event.target.value })} />
            <CmNativeInput label="Cliente" id={`${formId}-client`} name="client" value={draft.client} required maxLength={100}
              aria-invalid={invalidField === 'client'} onChange={event => update({ client: event.target.value })} />
            <CmNativeSelect label="Situação" id={`${formId}-status`} value={draft.status} options={statusOptions} onChange={event => {
              const status = statuses.find(status => status === event.target.value)
              if (status) update({ status, date: draft.date || localDate() })
            }} />
          </>
        )}
        {hasAppointment && (
          <>
            <CmNativeSelect label="Técnico responsável" id={`${formId}-technician`} name="technician"
              value={draft.technician} required aria-invalid={invalidField === 'technician'}
              onChange={event => update({ technician: event.target.value })}
              options={[{ value: '', label: 'Escolher técnico' }, ...technicians.map(name => ({ value: name, label: name }))]} />
            <CmNativeInput label="Data da visita" id={`${formId}-date`} name="date" type="date" value={draft.date} required max="9999-12-31"
              aria-invalid={invalidField === 'date'} onChange={event => update({ date: event.target.value })} />
            <CmNativeInput label="Horário da visita" id={`${formId}-time`} name="time" type="time" value={draft.time} required
              aria-invalid={invalidField === 'time'} onChange={event => update({ time: event.target.value })} />
          </>
        )}
      </CmForm>
    </CmDialog>
  )
}
