import { useState } from 'react'
import { CmButton, CmCalendar, CmScheduler, type CmSchedulerEvent } from '@cosmemilton/ui/client'
import { CmRow, CmStack, CmText } from '@cosmemilton/ui/server'

const diaLongo = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })
const horario = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' })

function DiaSelecionado() {
  const [dia, setDia] = useState(() => new Date())
  return <CmCalendar value={dia} onSelect={setDia} />
}

function CalendarioMensal() {
  const [dia, setDia] = useState(() => new Date())
  function mudarMes(deslocamento: number) {
    setDia(anterior => new Date(anterior.getFullYear(), anterior.getMonth() + deslocamento, 1))
  }
  const fimDeSemana = dia.getDay() === 0 || dia.getDay() === 6
  return <CmStack gap="sm">
    <CmRow gap="sm" wrap>
      <CmButton variant="outline" size="sm" onClick={() => mudarMes(-1)}>Mês anterior</CmButton>
      <CmButton variant="outline" size="sm" onClick={() => mudarMes(1)}>Próximo mês</CmButton>
    </CmRow>
    <CmCalendar value={dia} onSelect={setDia} />
    <CmText size="sm" aria-live="polite">{diaLongo.format(dia)} · {fimDeSemana ? 'Plantão das 8h às 12h' : 'Atendimento das 8h às 18h'}</CmText>
  </CmStack>
}

export const calendario = {
  sections: [
    { title: 'Seleção de um dia', demo: DiaSelecionado },
    {
      title: 'Consulta ao expediente por data',
      description: 'Navegue pelos meses e consulte o expediente de cada data selecionada.',
      demo: CalendarioMensal,
    },
  ],
}

function compromissos(dia: Date): CmSchedulerEvent[] {
  const as = (hora: number) => new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), hora)
  return [{ id: 'coleta', title: 'Coleta de materiais', start: as(9), end: as(10), tone: 'info' },
    { id: 'vistoria', title: 'Vistoria da unidade', start: as(11), end: as(12), tone: 'success' }]
}

function AgendaDoDia() {
  const [dia] = useState(() => new Date())
  const [selecionado, setSelecionado] = useState<CmSchedulerEvent>()
  return <CmStack gap="sm">
    <CmScheduler defaultDate={dia} defaultView="day" startHour={8} endHour={13} hourHeight={48}
      showHeader={false} events={compromissos(dia)} onEventClick={setSelecionado} />
    {selecionado && <CmText size="sm" aria-live="polite">{selecionado.title} · {horario.format(new Date(selecionado.start))}</CmText>}
  </CmStack>
}

function AgendaDeVisitas() {
  const [dia] = useState(() => new Date())
  const [eventos, setEventos] = useState(() => compromissos(dia))
  const [atual, setAtual] = useState<CmSchedulerEvent>()
  return <CmStack gap="sm">
    <CmScheduler defaultDate={dia} defaultView="day" startHour={8} endHour={13} slotMinutes={30} hourHeight={48}
      events={eventos} onEventClick={setAtual} onSlotClick={slot => {
        const existente = eventos.find(evento => new Date(evento.start) < slot.end && new Date(evento.end) > slot.start)
        if (existente) { setAtual(existente); return }
        const nova = { id: slot.start.toISOString(), title: 'Visita técnica', start: slot.start, end: slot.end, tone: 'primary' as const }
        setEventos(anterior => [...anterior, nova])
        setAtual(nova)
      }} />
    <CmText size="sm" aria-live="polite">{atual
      ? atual.title + ' · ' + diaLongo.format(new Date(atual.start)) + ' às ' + horario.format(new Date(atual.start))
      : 'Selecione um horário livre para incluir uma visita de 30 minutos.'}</CmText>
  </CmStack>
}

export const agenda = {
  sections: [
    {
      title: 'Agenda do dia',
      wide: true,
      demo: AgendaDoDia,
    },
    {
      title: 'Agendamento de visitas no dia ou na semana',
      description: 'Alterne entre dia e semana, consulte eventos e reserve uma visita ao selecionar um horário livre.',
      wide: true,
      demo: AgendaDeVisitas,
    },
  ],
}
