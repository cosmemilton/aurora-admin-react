import { useId, useRef, useState, type FormEvent } from 'react'
import { UserRoundPlus, UsersRound } from '@cosmemilton/ui/icons'
import {
  CmAvatar,
  CmButton,
  CmDataTable,
  CmDialog,
  CmFormActions,
  CmRadioGroup,
  useCmToast,
  type CmDataTableColumn,
} from '@cosmemilton/ui/client'
import { CmBadge, CmForm, CmListPanel, CmNativeInput, CmPage, CmPageHeader, CmRow, CmStack, CmText } from '@cosmemilton/ui/server'
import { normalizeSearch } from '../../utils/normalizeSearch'
import { StatusFilter } from '../../components/StatusFilter'
import { clientStatus, getInitials, newCrmId, useCrmClients, type CrmClient } from './data'

type ClientStatus = CrmClient['status']
type ClientDraft = Omit<CrmClient, 'createdAt'>

const statusOptions = (Object.keys(clientStatus) as ClientStatus[]).map((value) => ({
  value,
  label: clientStatus[value].label,
}))

const emptyDraft: ClientDraft = {
  id: '',
  name: '',
  company: '',
  email: '',
  city: '',
  status: 'prospect',
}

export function ClientsPage() {
  const [clients, setClients] = useCrmClients()
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [draft, setDraft] = useState<ClientDraft | null>(null)
  const [invalidField, setInvalidField] = useState('')
  const { toast } = useCmToast()
  const formId = useId()
  const nameInput = useRef<HTMLInputElement>(null)
  const searchInput = useRef<HTMLInputElement>(null)

  const search = normalizeSearch(query)
  const visibleClients = clients.filter((client) => {
    const matchesStatus = statusFilter === 'all' || client.status === statusFilter
    const details = normalizeSearch(`${client.name} ${client.company} ${client.email} ${client.city}`)
    const matchesQuery = details.includes(search)
    return matchesStatus && matchesQuery
  })

  function openEditor(client?: CrmClient) {
    setInvalidField('')
    setDraft(client ?? emptyDraft)
  }

  function closeEditor() {
    setDraft(null)
  }

  function updateDraft<Field extends keyof ClientDraft>(field: Field, value: ClientDraft[Field]) {
    setDraft((current) => current ? { ...current, [field]: value } : current)
    if (invalidField === field) setInvalidField('')
  }

  function clearFilters() {
    setQuery('')
    setStatusFilter('all')
  }

  function saveClient(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!draft) return

    const name = draft.name.trim()
    const company = draft.company.trim()
    const email = draft.email.trim().toLowerCase()
    const city = draft.city.trim()
    const form = event.currentTarget

    function correct(field: string, message: string) {
      setInvalidField(field)
      const input = form.elements.namedItem(field)
      if (input instanceof HTMLInputElement) input.focus()
      toast(message, { tone: 'danger' })
    }

    if (!name) return correct('name', 'Informe o nome completo.')
    if (!company) return correct('company', 'Informe a empresa.')
    const emailInput = form.elements.namedItem('email') as HTMLInputElement
    if (!email || !emailInput.validity.valid) return correct('email', 'Informe um e-mail válido.')
    if (!city) return correct('city', 'Informe a cidade.')

    if (clients.some((client) => client.id !== draft.id && client.email.toLowerCase() === email)) {
      return correct('email', 'Este e-mail já está cadastrado para outro cliente.')
    }

    const values = { name, company, email, city, status: draft.status }
    if (draft.id) {
      setClients((current) => current.map((client) => (
        client.id === draft.id ? { ...client, ...values } : client
      )))
      toast('Alterações salvas.', { tone: 'success' })
    } else {
      const client = { ...values, id: newCrmId(), createdAt: new Date().toISOString().slice(0, 10) }
      setClients((current) => [client, ...current])
      clearFilters()
      toast('Cliente cadastrado.', { tone: 'success' })
    }
    closeEditor()
    requestAnimationFrame(() => {
      if (document.activeElement === document.body) searchInput.current?.focus()
    })
  }

  const columns: CmDataTableColumn<CrmClient>[] = [
    {
      key: 'name', header: 'Cliente', sortable: true, hideable: false, render: client => (
        <CmRow align="center" gap="sm">
          <CmAvatar size="sm" fallback={getInitials(client.name)} aria-hidden="true" />
          <CmStack gap="xs" minWidth={0}>
            <CmText weight="semibold" wrap="anywhere">{client.name}</CmText>
            <CmText tone="muted" size="sm" wrap="anywhere">{client.company}</CmText>
          </CmStack>
        </CmRow>
      ),
    },
    { key: 'email', header: 'E-mail', sortable: true },
    { key: 'city', header: 'Cidade', sortable: true },
    {
      key: 'status', header: 'Situação', sortable: true, sortValue: client => clientStatus[client.status].label, render: client => (
        <CmBadge variant="soft" tone={clientStatus[client.status].tone}>
          {clientStatus[client.status].label}
        </CmBadge>
      ),
    },
    {
      key: 'actions', header: 'Ação', hideable: false, align: 'right', render: client => (
        <CmButton variant="outline" presentation="tableAction" aria-label={`Editar ${client.name}`}
          onClick={() => openEditor(client)}>
          Editar
        </CmButton>
      ),
    },
  ]

  return (
    <CmPage as="section" fullWidth padding="none" gap="lg">
      <CmPageHeader layout="wrap"
        title="Clientes"
        description="Consulte e atualize sua carteira de contatos."
        actions={
          <CmButton tone="primary" icon={<UserRoundPlus size={17} />} onClick={() => openEditor()}>
            Novo cliente
          </CmButton>
        }
      />

      <CmListPanel
        title="Carteira de clientes"
        description={<CmText inline tone="muted" aria-live="polite">{visibleClients.length} de {clients.length} clientes</CmText>}
        filterLabel="Filtros de clientes"
        filters={<>
          <CmNativeInput label="Buscar clientes" id="crm-client-search" ref={searchInput} type="search" placeholder="Nome, empresa, e-mail ou cidade"
            value={query} onChange={event => setQuery(event.target.value)} />
          <StatusFilter id="crm-client-status" value={statusFilter} allValue="all"
            onChange={setStatusFilter} options={statusOptions} />
        </>}
      >
        <CmDataTable columns={columns} data={visibleClients} rowKey="id" pagination={false} tableKey="aurora.crm.clientes"
          scrollAreaLabel="Carteira de clientes" tableMinWidth={680}
          emptyTitle={clients.length ? 'Nenhum cliente encontrado' : 'Sua carteira está vazia'}
          emptyDescription={clients.length ? 'Altere a busca ou limpe os filtros.' : 'Adicione seu primeiro contato.'}
          emptyIcon={<UsersRound size={28} aria-hidden="true" />}
          emptyActionLabel={clients.length ? 'Limpar filtros' : 'Novo cliente'}
          onEmptyAction={clients.length ? () => {
            clearFilters()
            searchInput.current?.focus()
          } : () => openEditor()} />
      </CmListPanel>

      <CmDialog
        open={draft !== null}
        onClose={closeEditor}
        title={draft?.id ? 'Editar cliente' : 'Novo cliente'}
        description="Preencha os dados de contato e a situação do relacionamento."
        initialFocusRef={nameInput}
        footer={<CmFormActions formId={formId} onCancel={closeEditor} submitLabel="Salvar cliente" />}
      >
        {draft && (
          <CmForm id={formId} onSubmit={saveClient} noValidate surface="plain"
            layout="grid" columns={{ base: 1, sm: 2 }} gap="md">
            <CmNativeInput label="Nome completo" id={`${formId}-name`} name="name" ref={nameInput} autoComplete="name" required
              aria-invalid={invalidField === 'name'} value={draft.name}
              onChange={event => updateDraft('name', event.target.value)} />
            <CmNativeInput label="Empresa" id={`${formId}-company`} name="company" autoComplete="organization" required
              aria-invalid={invalidField === 'company'} value={draft.company}
              onChange={event => updateDraft('company', event.target.value)} />
            <CmNativeInput label="E-mail" id={`${formId}-email`} name="email" type="email" autoComplete="email" required
              aria-invalid={invalidField === 'email'} value={draft.email}
              onChange={event => updateDraft('email', event.target.value)} />
            <CmNativeInput label="Cidade" id={`${formId}-city`} name="city" autoComplete="address-level2" required
              aria-invalid={invalidField === 'city'} value={draft.city}
              onChange={event => updateDraft('city', event.target.value)} />
            <CmStack role="group" aria-labelledby={`${formId}-status`} gap="sm">
              <CmText id={`${formId}-status`} weight="semibold">Situação do cliente</CmText>
              <CmRadioGroup
                name="status"
                value={draft.status}
                onChange={(value) => updateDraft('status', value as ClientStatus)}
                options={statusOptions}
              />
            </CmStack>
          </CmForm>
        )}
      </CmDialog>
    </CmPage>
  )
}
