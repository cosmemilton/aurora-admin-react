import { useEffect, useState } from 'react'
import {
  CmButton, CmEmpty, CmInput, CmLogView, CmProgress, CmProgressModal, CmSelect, CmSlider,
  CmToastNotice, CmToastProvider, useCmToast,
} from '@cosmemilton/ui/client'
import { CmRow, CmStack, CmStatusDot, CmText } from '@cosmemilton/ui/server'
import type { ComponentExample } from '../types'

function EmptySearch() {
  const [query, setQuery] = useState('arquivado')
  const matches = ['Pedido 1024', 'Pedido 2051'].filter(item => item.toLowerCase().includes(query.toLowerCase()))
  return <CmStack gap="sm">
    <CmInput label="Buscar pedido" value={query} onChange={event => setQuery(event.target.value)} />
    {matches.length ? matches.map(item => <CmText key={item}>{item}</CmText>) : <CmEmpty
      title="Nenhum pedido encontrado" description="Confira o número ou remova o filtro de busca."
      actionLabel="Limpar filtro" onAction={() => setQuery('')} />}
  </CmStack>
}

const lines = ['Ler lista de produtos', 'Conferir códigos', 'Gerar resumo']
function DeliveryLog() {
  const [count, setCount] = useState(1)
  return <CmStack gap="sm">
    <CmLogView label="Conferência do lote" live autoScroll maxHeight={120}
      entries={lines.slice(0, count).map((text, i) => ({ id: text, text, status: 'done', meta: `Etapa ${i + 1}` }))} />
    <CmButton variant="outline" onClick={() => setCount(count === lines.length ? 1 : count + 1)}>
      {count === lines.length ? 'Reiniciar conferência' : 'Concluir próxima etapa'}
    </CmButton>
  </CmStack>
}

function ShippingProgress() {
  return <CmProgress label="Expedição" value={65} showValue />
}

function ProgressSizes() {
  const sizes = [['xs', 4], ['sm', 8], ['md', 12], ['lg', 16]] as const
  return <CmStack gap="md">
    {sizes.map(([size, pixels]) =>
      <CmProgress key={size} label={`${size} · ${pixels} px`} value={65} barThickness={size} />)}
  </CmStack>
}

function CustomProgressSize() {
  const [pixels, setPixels] = useState(6)
  return <CmStack gap="md">
    <CmSlider label="Espessura em pixels" min={1} max={24} value={pixels} onChange={setPixels}
      showValue valueFormat={value => `${value} px`} />
    <CmProgress label="Lote conferido" value={65} barThickness={pixels} showValue />
  </CmStack>
}

function PickingProgress() {
  const [count, setCount] = useState(2)
  const total = 8
  return <CmStack gap="sm">
    <CmProgress label="Separação do pedido" value={count} max={total} barThickness="sm" showValue
      valueFormat={({ value, max }) => `${value} de ${max} itens`} />
    <CmButton variant="outline" onClick={() => setCount(current => current === total ? 0 : current + 1)}>
      {count === total ? 'Reiniciar separação' : 'Separar um item'}
    </CmButton>
  </CmStack>
}

function PreparingPreview({ detailed = false }: { detailed?: boolean }) {
  const [stage, setStage] = useState<number | null>(null)
  const { toast } = useCmToast()
  const captions = detailed ? ['Receber lista', 'Relacionar produtos', 'Montar prévia'] : ['Montar prévia']
  const total = captions.length
  useEffect(() => {
    if (stage === null) return
    const timer = window.setTimeout(() => {
      if (stage + 1 < total) setStage(stage + 1)
      else {
        setStage(null)
        toast('Prévia de demonstração pronta.', { tone: 'success' })
      }
    }, 900)
    return () => window.clearTimeout(timer)
  }, [stage, total, toast])
  return <>
    <CmButton onClick={() => setStage(0)}>Simular preparo da prévia</CmButton>
    <CmProgressModal open={stage !== null} title="Preparando prévia" description="Simulação local de processamento."
      steps={captions.map((label, i) => ({
        id: label, label, status: i < (stage ?? 0) ? 'completed' : i === stage ? 'loading' : 'pending',
      }))} />
  </>
}

function Availability() {
  const [online, setOnline] = useState(true)
  return <CmStack gap="sm">
    <CmRow gap="sm" align="center"><CmStatusDot tone={online ? 'success' : 'default'} pulse={online} />
      <CmText>{online ? 'Monitoramento ao vivo' : 'Monitoramento pausado'}</CmText>
    </CmRow>
    <CmButton variant="outline" onClick={() => setOnline(!online)}>{online ? 'Pausar' : 'Retomar'}</CmButton>
  </CmStack>
}

function SaveDraft({ details = false }: { details?: boolean }) {
  const [revision, setRevision] = useState(0)
  return <>
    <CmButton onClick={() => setRevision(value => value + 1)}>Salvar rascunho de exemplo</CmButton>
    <CmToastNotice title={revision ? 'Rascunho salvo' : undefined}
      description={revision && details ? `A revisão ${revision} está disponível nesta demonstração.` : undefined}
      key={revision} tone="success" duration={details ? 4500 : 3000} />
  </>
}

function ToastTrigger() {
  const { toast } = useCmToast()
  return <CmButton onClick={() => toast('Conferência registrada nesta demonstração.', { title: 'Lote conferido', tone: 'success' })}>
    Conferir lote de exemplo
  </CmButton>
}

function PositionedToast({ choose = false }: { choose?: boolean }) {
  const [position, setPosition] = useState<'top-right' | 'bottom-left'>('top-right')
  return <CmStack gap="sm">
    {choose && <CmSelect label="Posição da notificação" value={position}
      options={[{ value: 'top-right', label: 'Superior direita' }, { value: 'bottom-left', label: 'Inferior esquerda' }]}
      onChange={value => setPosition(value === 'top-right' ? 'top-right' : 'bottom-left')} />}
    <CmToastProvider position={position}><ToastTrigger /></CmToastProvider>
  </CmStack>
}

export const status: Record<string, ComponentExample> = {
  CmEmpty: {
    sections: [
      { title: 'Agenda sem atendimentos', demo: () => <CmEmpty title="Nenhum atendimento agendado" /> },
      {
        title: 'Busca vazia com recuperação dos pedidos',
        description: 'Limpe a pesquisa diretamente no estado vazio para recuperar os pedidos.',
        demo: EmptySearch,
      },
    ],
  },
  CmLogView: {
    sections: [
      {
        title: 'Histórico do pedido',
        demo: () => <CmLogView label="Histórico do pedido" entries={[
          { text: 'Pedido registrado', status: 'done' }, { text: 'Separação iniciada', status: 'running' },
        ]} />,
      },
      {
        title: 'Conferência do lote em tempo real',
        description: 'Acrescente etapas concluídas com anúncio acessível e rolagem automática.',
        demo: DeliveryLog,
      },
    ],
  },
  CmProgress: {
    sections: [
      { title: 'Avanço em porcentagem', demo: ShippingProgress },
      { title: 'Separação por quantidade de itens', demo: PickingProgress },
      { title: 'Quatro espessuras de barra', description: 'Os mesmos tamanhos de barThickness se aplicam ao CmBarChart.', demo: ProgressSizes },
      { title: 'Espessura personalizada', description: 'Ajuste o valor numérico de barThickness para comparar as alturas.', demo: CustomProgressSize },
    ],
  },
  CmProgressModal: {
    sections: [
      { title: 'Preparo em uma etapa', demo: PreparingPreview },
      {
        title: 'Acompanhamento de três etapas',
        description: 'Acompanhe as etapas da simulação e receba o resultado por toast ao concluir.',
        demo: () => <PreparingPreview detailed />,
      },
    ],
  },
  CmStatusDot: {
    sections: [
      {
        title: 'Indicador de disponibilidade',
        demo: () => <CmRow gap="sm" align="center"><CmStatusDot tone="success" /><CmText>Disponível</CmText></CmRow>,
      },
      {
        title: 'Monitoramento ao vivo ou pausado',
        description: 'Associe o indicador pulsante à disponibilidade do monitoramento.',
        demo: Availability,
      },
    ],
  },
  CmToastNotice: {
    sections: [
      { title: 'Notificação ao salvar', demo: SaveDraft },
      {
        title: 'Notificação com número da revisão',
        description: 'Dispare uma notificação a cada revisão com título, duração e número da versão.',
        demo: () => <SaveDraft details />,
      },
    ],
  },
  CmToastProvider: {
    sections: [
      { title: 'Pilha no canto superior', demo: PositionedToast },
      {
        title: 'Posição da pilha configurável',
        description: 'Escolha onde a pilha de notificações aparece antes de conferir o lote.',
        demo: () => <PositionedToast choose />,
      },
    ],
  },
}
