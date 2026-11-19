import { useId, useRef, useState, type FormEvent } from 'react'
import { ArrowRight, CalendarDays, Check, Plus, UserRound } from '@cosmemilton/ui/icons'
import { AppLink } from '../../components/AppLink'
import { useSearchParams } from 'react-router-dom'
import { CmButton, CmDialog, CmFormActions, useCmToast } from '@cosmemilton/ui/client'
import {
  CmBadge,
  CmCard,
  CmForm,
  CmGridContainer,
  CmListPanel,
  CmNativeInput,
  CmNativeSelect,
  CmPage,
  CmPageHeader,
  CmRow,
  CmStack,
  CmText,
} from '@cosmemilton/ui/server'
import { normalizeSearch } from '../../utils/normalizeSearch'
import {
  formatCrmCurrency,
  formatCrmShortDate,
  newCrmId,
  opportunityStages,
  useCrmClients,
  useCrmOpportunities,
  type CrmOpportunity,
} from './data'

const stageOptions = [
  { value: 'all', label: 'Todas as etapas' },
  ...opportunityStages.map(({ id, label }) => ({ value: id, label })),
]

export function OpportunitiesPage() {
  const [clients] = useCrmClients()
  const [opportunities, setOpportunities] = useCrmOpportunities()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [creating, setCreating] = useState(false)
  const [invalidField, setInvalidField] = useState('')
  const formId = useId()
  const titleInput = useRef<HTMLInputElement>(null)
  const { toast } = useCmToast()
  const stageFilter = opportunityStages.find(({ id }) => id === params.get('etapa'))?.id ?? 'all'
  const visibleStages = opportunityStages.filter(({ id }) => stageFilter === 'all' || id === stageFilter)
  const term = normalizeSearch(query)
  const results = opportunities.filter((opportunity) => {
    const company = clients.find(({ id }) => id === opportunity.clientId)?.company ?? ''
    const searchText = normalizeSearch(`${opportunity.title} ${company} ${opportunity.owner}`)
    return (stageFilter === 'all' || opportunity.stage === stageFilter) && searchText.includes(term)
  })

  function changeStageFilter(value: string) {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous)
        if (value === 'all') next.delete('etapa')
        else next.set('etapa', value)
        return next
      },
      { replace: true },
    )
  }

  function advanceOpportunity(opportunity: CrmOpportunity) {
    const stageIndex = opportunityStages.findIndex(({ id }) => id === opportunity.stage)
    const nextStage = opportunityStages[stageIndex + 1]
    if (!nextStage) return
    setOpportunities((current) =>
      current.map((item) => (item.id === opportunity.id ? { ...item, stage: nextStage.id } : item)),
    )
    toast(`${opportunity.title} passou para ${nextStage.label}.`, { tone: 'success' })
    requestAnimationFrame(() => {
      const target = stageFilter === 'all' ? `crm-deal-${opportunity.id}` : `crm-stage-${stageFilter}`
      document.getElementById(target)?.focus()
    })
  }

  function openForm() {
    setInvalidField('')
    setCreating(true)
  }

  function createOpportunity(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = new FormData(form)
    const selectedClient = String(fields.get('client') ?? '')
    const title = String(fields.get('title') ?? '').trim()
    const owner = String(fields.get('owner') ?? '').trim()
    const value = Number(fields.get('value'))
    const expectedAt = String(fields.get('expectedAt') ?? '')

    function correct(field: string, message: string) {
      setInvalidField(field)
      const input = form.elements.namedItem(field)
      if (input instanceof HTMLInputElement || input instanceof HTMLSelectElement) input.focus()
      toast(message, { tone: 'danger' })
    }

    if (!title) return correct('title', 'Informe o título da oportunidade.')
    if (!clients.some(({ id }) => id === selectedClient)) return correct('client', 'Selecione a empresa cliente.')
    const amountInput = form.elements.namedItem('value') as HTMLInputElement
    if (!amountInput.validity.valid || !Number.isFinite(value) || value <= 0) {
      return correct('value', 'Informe um valor entre R$ 0,01 e R$ 999.999.999,00, com até duas casas decimais.')
    }
    if (!expectedAt) return correct('expectedAt', 'Informe a previsão de fechamento.')
    if (!owner) return correct('owner', 'Informe o responsável pela oportunidade.')

    setOpportunities((current) => [
      {
        id: newCrmId(),
        title,
        owner,
        value,
        expectedAt,
        clientId: selectedClient,
        stage: 'qualification',
      },
      ...current,
    ])
    setQuery('')
    changeStageFilter('all')
    toast(`${title} foi incluída no funil.`, { tone: 'success' })
    setCreating(false)
  }

  return (
    <CmPage as="section" fullWidth padding="none" gap="lg">
      <CmPageHeader layout="wrap"
        title="Oportunidades"
        description="Organize seu funil e avance as negociações conforme evoluem."
        actions={
          <CmButton
            tone="primary"
            icon={<Plus size={17} />}
            onClick={openForm}
            disabled={!clients.length}
          >
            Nova oportunidade
          </CmButton>
        }
      />

      {!clients.length && (
        <CmText>
          Para criar uma oportunidade,{' '}
          <AppLink variant="default" href="/app/crm/clientes">
            cadastre um cliente
          </AppLink>
          .
        </CmText>
      )}
      <CmListPanel
        title="Funil de oportunidades"
        description={<CmText inline tone="muted" aria-live="polite">{results.length} de {opportunities.length} oportunidades</CmText>}
        filterLabel="Filtros de oportunidades"
        filters={<>
          <CmNativeInput label="Buscar oportunidades" id="crm-deal-search" type="search" placeholder="Título, empresa ou responsável"
            value={query} onChange={event => setQuery(event.target.value)} />
          <CmNativeSelect label="Etapa do funil" id="crm-deal-stage" value={stageFilter} onChange={event => changeStageFilter(event.target.value)} options={stageOptions} />
        </>}
      >
        <CmGridContainer spacing="md" columns={{ base: 1, sm: 2, xl: 4 }}
          templateColumns={stageFilter === 'all' ? undefined : 'minmax(0, 28rem)'}>
          {visibleStages.map((stage) => {
            const deals = results.filter((item) => item.stage === stage.id)
            const total = deals.reduce((sum, { value }) => sum + value, 0)
            return (
              <CmStack as="section" key={stage.id} aria-labelledby={`crm-stage-${stage.id}`}
                gap="sm" padding="sm" radius="lg" border="sm" surface="muted" minWidth={0}>
                <CmRow justify="between" align="center" gap="sm" wrap>
                  <CmText as="h3" id={`crm-stage-${stage.id}`} tabIndex={-1} weight="bold" wrap="anywhere">{stage.label}</CmText>
                  <CmBadge tone={stage.tone} variant="soft" aria-label={`${deals.length} oportunidades`}>
                    {deals.length}
                  </CmBadge>
                </CmRow>
                <CmText tone="muted" size="sm">{formatCrmCurrency(total)}</CmText>
                {deals.map((deal) => {
                  const company =
                    clients.find(({ id }) => id === deal.clientId)?.company ?? 'Cliente indisponível'
                  return (
                    <CmCard key={deal.id} padding="sm">
                      <CmStack gap="xs" align="start">
                        <CmText as="h4" id={`crm-deal-${deal.id}`} tabIndex={-1} weight="bold" wrap="anywhere">{deal.title}</CmText>
                        <CmText tone="muted" size="sm" wrap="anywhere">{company}</CmText>
                        <CmText weight="bold">{formatCrmCurrency(deal.value)}</CmText>
                        <CmRow wrap gap="sm">
                          <CmRow as="span" align="center" gap="xs">
                            <UserRound size={14} aria-hidden="true" />
                            <CmText inline size="sm" tone="muted" wrap="anywhere">{deal.owner}</CmText>
                          </CmRow>
                          <CmRow as="span" align="center" gap="xs">
                            <CalendarDays size={14} aria-hidden="true" />
                            <CmText as="time" size="sm" tone="muted" dateTime={deal.expectedAt}>{formatCrmShortDate(deal.expectedAt)}</CmText>
                          </CmRow>
                        </CmRow>
                        {deal.stage === 'won' ? (
                          <CmBadge variant="soft" tone="success">
                            <Check size={13} aria-hidden="true" /> Ganha
                          </CmBadge>
                        ) : (
                          <CmButton
                            variant="outline"
                            tone="primary"
                            size="sm"
                            trailingIcon={<ArrowRight size={14} aria-hidden="true" />}
                            onClick={() => advanceOpportunity(deal)}
                            aria-label={`${deal.stage === 'negotiation' ? 'Fechar venda' : 'Avançar'}: ${deal.title}`}
                          >
                            {deal.stage === 'negotiation' ? 'Fechar venda' : 'Avançar'}
                          </CmButton>
                        )}
                      </CmStack>
                    </CmCard>
                  )
                })}
                {!deals.length && <CmText tone="muted" size="sm">Sem oportunidades nesta etapa.</CmText>}
              </CmStack>
            )
          })}
        </CmGridContainer>
      </CmListPanel>

      <CmDialog
        title="Nova oportunidade"
        description="A negociação começa em qualificação."
        open={creating}
        size="lg"
        initialFocusRef={titleInput}
        footer={<CmFormActions formId={formId} onCancel={() => setCreating(false)} submitLabel="Salvar oportunidade" />}
        onClose={() => setCreating(false)}
      >
        <CmForm id={formId} onSubmit={createOpportunity} noValidate surface="plain"
          layout="grid" columns={{ base: 1, sm: 2 }} gap="md" onChange={event => {
            const input = event.target
            if ((input instanceof HTMLInputElement || input instanceof HTMLSelectElement) && input.name === invalidField) {
              setInvalidField('')
            }
          }}>
          <CmNativeInput label="Título" id={`${formId}-title`} ref={titleInput} name="title" required maxLength={110}
            aria-invalid={invalidField === 'title'} />
          <CmNativeSelect label="Empresa cliente" id={`${formId}-client`} name="client" defaultValue="" required
            aria-invalid={invalidField === 'client'} options={[
              { value: '', label: 'Selecione uma empresa', disabled: true },
              ...clients.map(({ id, company }) => ({ value: id, label: company })),
            ]} />
          <CmNativeInput label="Valor em reais" id={`${formId}-value`} name="value" type="number" inputMode="decimal" required
            min="0.01" step="0.01" max="999999999" aria-invalid={invalidField === 'value'} />
          <CmNativeInput label="Previsão de fechamento" id={`${formId}-expectedAt`} name="expectedAt" type="date" required
            aria-invalid={invalidField === 'expectedAt'} />
          <CmNativeInput label="Responsável" id={`${formId}-owner`} name="owner" required maxLength={80} aria-invalid={invalidField === 'owner'} />
        </CmForm>
      </CmDialog>
    </CmPage>
  )
}
