import { CalendarDays, CheckCheck, ClipboardList, Wrench } from '@cosmemilton/ui/icons'
import { AppLink } from '../../components/AppLink'
import {
  CmCard,
  CmGridContainer,
  CmMetricCard,
  CmMetricGrid,
  CmPage,
  CmPageHeader,
  CmSectionHeader,
  CmTimeline,
} from '@cosmemilton/ui/server'
import { CmBarChart, CmEmpty } from '@cosmemilton/ui/client'
import {
  compareAppointments,
  displayDate,
  localDate,
  orderCode,
  statusTones,
  technicians,
  useServiceOrders,
} from './data'

export function ServicesDashboard() {
  const [orders] = useServiceOrders()
  const today = localDate()
  const waiting = orders.filter((order) => order.status === 'Aberta')
  const active = orders.filter((order) => order.status === 'Em atendimento')
  const appointments = orders.filter((order) => order.date === today)
  const completed = orders.filter((order) => order.status === 'Concluída')
  const upcoming = orders
    .filter((order) => order.date >= today && order.status !== 'Concluída')
    .sort(compareAppointments)
    .slice(0, 4)
  const workload = technicians.map((technician) => ({
    label: technician,
    tone: 'info' as const,
    value: orders.filter((order) => order.technician === technician && order.status !== 'Concluída').length,
  }))

  return (
    <CmPage as="section" fullWidth padding="none" gap="lg">
      <CmPageHeader layout="wrap"
        title="Operação de serviços"
        description="Acompanhe os chamados, as visitas e a agenda da equipe técnica."
        actions={
          <AppLink variant="button" tone="primary" href="/app/servicos/ordens?ordem=nova">
            Nova ordem de serviço
          </AppLink>
        }
      />
      <CmMetricGrid label="Indicadores de serviços">
        <CmMetricCard
          variant="gradient"
          tone="primary"
          title="Aguardando agenda"
          value={waiting.length}
          description="Ordens sem visita marcada"
          icon={<ClipboardList size={20} />}
        />
        <CmMetricCard
          variant="gradient"
          tone="info"
          title="Visitas de hoje"
          value={appointments.length}
          description={displayDate(today)}
          icon={<CalendarDays size={20} />}
        />
        <CmMetricCard
          variant="gradient"
          tone="warning"
          title="Em atendimento"
          value={active.length}
          description="Serviços em execução"
          icon={<Wrench size={20} />}
        />
        <CmMetricCard
          variant="gradient"
          tone="success"
          title="Concluídas"
          value={completed.length}
          description="Serviços finalizados"
          icon={<CheckCheck size={20} />}
        />
      </CmMetricGrid>
      <CmGridContainer minColumnWidth="25rem" spacing="md">
        <CmCard
          header={
            <CmSectionHeader
              title="Roteiro de visitas"
              description="Atendimentos em aberto a partir de hoje"
              actions={
                <AppLink variant="default" tone="primary" href="/app/servicos/agenda">
                  Ver agenda
                </AppLink>
              }
            />
          }
        >
          {upcoming.length ? (
            <CmTimeline
              variant="connected"
              labelWidth={52}
              items={upcoming.map((order) => ({
                id: order.id,
                label: order.time,
                tone: statusTones[order.status],
                title: (
                  <AppLink variant="default" tone="primary"
                    href={`/app/servicos/ordens?ordem=${order.id}`}
                  >
                    {order.service}
                  </AppLink>
                ),
                description: `${displayDate(order.date)} · ${order.technician} · ${order.client}`,
              }))}
            />
          ) : (
            <CmEmpty title="Nenhuma visita prevista" />
          )}
        </CmCard>
        <CmBarChart
          title="Carga por técnico"
          description="Atendimentos agendados ou em execução"
          orientation="horizontal"
          height={215}
          data={workload}
          showValues
        />
      </CmGridContainer>
      <CmCard
        header={
          <CmSectionHeader
            title="Ordens aguardando agendamento"
            actions={
              <AppLink variant="default" tone="primary" href="/app/servicos/ordens?situacao=Aberta">
                Ver fila
              </AppLink>
            }
          />
        }
      >
        {waiting.length ? (
          <CmTimeline
            items={waiting.slice(0, 4).map((order) => ({
              id: order.id,
              tone: 'warning',
              title: order.service,
              description: `${orderCode(order.id)} · ${order.client}`,
              trailing: (
                <AppLink variant="default" tone="primary"
                  href={`/app/servicos/agenda?ordem=${order.id}`}
                >
                  Agendar
                </AppLink>
              ),
            }))}
          />
        ) : (
          <CmEmpty title="Todas as ordens têm atendimento marcado" />
        )}
      </CmCard>
    </CmPage>
  )
}
