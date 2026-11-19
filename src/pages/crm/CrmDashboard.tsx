import { ArrowRight, BriefcaseBusiness, CircleCheck, HandCoins, Users } from '@cosmemilton/ui/icons'
import { AppLink } from '../../components/AppLink'
import { CmAvatar, CmBarChart, CmEmpty } from '@cosmemilton/ui/client'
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
import {
  clientStatus,
  formatCrmCurrency,
  getInitials,
  opportunityStages,
  useCrmClients,
  useCrmOpportunities,
} from './data'

export function CrmDashboard() {
  const [clients] = useCrmClients()
  const [opportunities] = useCrmOpportunities()

  const openDeals = opportunities.filter(({ stage }) => stage !== 'won')
  const wonDeals = opportunities.filter(({ stage }) => stage === 'won')
  const openValue = openDeals.reduce((total, { value }) => total + value, 0)
  const wonValue = wonDeals.reduce((total, { value }) => total + value, 0)
  const activeClients = clients.filter(({ status }) => status === 'active').length
  const prospectCount = clients.filter(({ status }) => status === 'prospect').length
  const recentClients = [...clients].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4)
  const mainDeal = [...openDeals].sort((a, b) => b.value - a.value)[0]
  const mainDealStage = opportunityStages.find(({ id }) => id === mainDeal?.stage)
  const mainDealClient = clients.find(({ id }) => id === mainDeal?.clientId)
  const pipelineData = opportunityStages
    .filter(({ id }) => id !== 'won')
    .map(({ id, label, tone }) => ({
      label,
      tone,
      value: openDeals
        .filter(({ stage }) => stage === id)
        .reduce((total, deal) => total + deal.value, 0),
    }))

  return (
    <CmPage as="section" fullWidth padding="none" gap="lg">
      <CmPageHeader layout="wrap"
        title="CRM"
        description="Acompanhe sua carteira de clientes e negociações em andamento."
      />

      <CmMetricGrid label="Indicadores de CRM">
        <CmMetricCard
          title="Valor em aberto"
          value={formatCrmCurrency(openValue)}
          description="No funil comercial"
          variant="gradient"
          tone="primary"
          icon={<HandCoins size={18} />}
        />
        <CmMetricCard
          title="Clientes ativos"
          value={activeClients}
          description={`${prospectCount} em prospecção`}
          tone="info"
          icon={<Users size={18} />}
        />
        <CmMetricCard
          title="Em negociação"
          value={openDeals.filter(({ stage }) => stage === 'negotiation').length}
          description={`${openDeals.length} oportunidades em aberto`}
          tone="warning"
          icon={<BriefcaseBusiness size={18} />}
        />
        <CmMetricCard
          title="Vendas fechadas"
          value={formatCrmCurrency(wonValue)}
          description={`${wonDeals.length} oportunidades ganhas`}
          tone="success"
          icon={<CircleCheck size={18} />}
        />
      </CmMetricGrid>

      <CmGridContainer autoFit minColumnWidth="26rem">
        <CmCard bodyPadding="md" header={
          <CmSectionHeader
            title="Distribuição do funil"
            description="Valor das oportunidades em aberto por etapa."
            actions={
              <AppLink variant="quiet" href="/app/crm/oportunidades">
                Ver funil <ArrowRight size={15} aria-hidden="true" />
              </AppLink>
            }
          />
        }>
          <CmStack gap="md">
            {openDeals.length ? (
              <CmBarChart
                data={pipelineData}
                orientation="horizontal"
                showValues
                valueFormat={formatCrmCurrency}
                accessibleTableLabel="Valor por etapa do funil"
              />
            ) : (
              <CmEmpty title="Nenhuma oportunidade em aberto" />
            )}
            {mainDeal && (
              <CmRow surface="muted" radius="md" border="sm" padding="md" gap="md" align="center" justify="between" wrap>
                <CmStack gap="xs" minWidth={0}>
                  <CmText tone="muted" size="sm">Maior oportunidade em aberto</CmText>
                  <CmText weight="bold" wrap="anywhere">{mainDeal.title}</CmText>
                  <CmText tone="muted" size="sm" wrap="anywhere">
                    {mainDealClient?.company} · {formatCrmCurrency(mainDeal.value)}
                  </CmText>
                </CmStack>
                <AppLink variant="quiet" href={`/app/crm/oportunidades?etapa=${mainDeal.stage}`}>
                  {mainDealStage?.label ?? 'Ver etapa'} <ArrowRight size={14} aria-hidden="true" />
                </AppLink>
              </CmRow>
            )}
          </CmStack>
        </CmCard>

        <CmCard bodyPadding="md" header={
          <CmSectionHeader
            title="Clientes recentes"
            description="Últimos contatos incluídos na carteira."
            actions={
              <AppLink variant="quiet" href="/app/crm/clientes">
                Ver clientes <ArrowRight size={15} aria-hidden="true" />
              </AppLink>
            }
          />
        }>
          {recentClients.length ? (
            <CmStack role="list" gap="md">
              {recentClients.map((client) => (
                <CmRow role="listitem" key={client.id} align="center" gap="sm">
                  <CmAvatar size="sm" fallback={getInitials(client.name)} aria-hidden="true" />
                  <CmStack minWidth={0} grow gap="xs">
                    <CmText weight="semibold" wrap="anywhere">{client.name}</CmText>
                    <CmText tone="muted" size="sm" wrap="anywhere">
                      {client.company} · {client.city}
                    </CmText>
                  </CmStack>
                  <CmBadge tone={clientStatus[client.status].tone} variant="soft">
                    {clientStatus[client.status].label}
                  </CmBadge>
                </CmRow>
              ))}
            </CmStack>
          ) : (
            <CmEmpty title="A carteira ainda não tem clientes" />
          )}
        </CmCard>
      </CmGridContainer>
    </CmPage>
  )
}
