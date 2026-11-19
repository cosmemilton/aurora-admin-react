import { useCallback, useId, useRef, useState } from 'react'
import {
  CmButton, CmConfirmDialog, CmDialog, CmDrawer, CmHoverCard, CmInput, CmPopover,
  CmPortal, CmPortalPanel, CmSelect, useCmToast,
} from '@cosmemilton/ui/client'
import { CmBadge, CmRow, CmStack, CmText } from '@cosmemilton/ui/server'
import type { ComponentExample } from '../types'

function OrderDialog({ editable = false }: { editable?: boolean }) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('Entrega na recepção')
  const [draft, setDraft] = useState(name)
  const input = useRef<HTMLInputElement>(null)
  const { toast } = useCmToast()
  return <>
    <CmButton onClick={() => { setDraft(name); setOpen(true) }}>
      {editable ? 'Editar instruções' : 'Ver pedido'}
    </CmButton>
    <CmDialog open={open} onClose={() => setOpen(false)} title={editable ? 'Instruções de entrega' : 'Pedido 1024'}
      size="sm" initialFocusRef={editable ? input : undefined}
      footer={editable && <CmButton disabled={!draft.trim()} onClick={() => {
        setName(draft.trim())
        setOpen(false)
        toast('Instruções atualizadas neste exemplo.', { tone: 'success' })
      }}>Aplicar instruções</CmButton>}>
      {editable ? <CmInput label="Instruções" ref={input} value={draft} onChange={event => setDraft(event.target.value)} />
        : <CmText>12 caixas de papel · Entrega na recepção</CmText>}
    </CmDialog>
  </>
}

function ChoosePath({ details = false }: { details?: boolean }) {
  const [open, setOpen] = useState(false)
  const [path, setPath] = useState<'guided' | 'free' | null>(null)
  function choose(next: 'guided' | 'free') {
    setPath(next)
    setOpen(false)
  }
  return <CmStack gap="sm">
    <CmButton onClick={() => setOpen(true)}>Escolher percurso de leitura</CmButton>
    {path && <CmText>{path === 'guided' ? 'Percurso guiado · comece pela identificação do cliente.'
      : 'Leitura livre · explore o catálogo na ordem que preferir.'}</CmText>}
    <CmConfirmDialog open={open} title="Como deseja explorar o catálogo?" tone="info"
      description={details ? 'Os dois percursos usam os mesmos exemplos de cadastro.' : undefined}
      confirmLabel="Percurso guiado" cancelLabel="Voltar"
      onConfirm={() => choose('guided')} onClose={() => { setOpen(false) }}>
      <CmStack gap="xs">
        <CmText>{details ? 'O percurso guiado segue identificação, contato e revisão.' : 'Escolha a leitura livre para explorar por conta própria.'}</CmText>
        <CmButton variant="ghost" onClick={() => choose('free')}>Começar pela leitura livre</CmButton>
      </CmStack>
    </CmConfirmDialog>
  </CmStack>
}

function FilterDrawer({ detailed = false }: { detailed?: boolean }) {
  const [open, setOpen] = useState(false)
  const [priority, setPriority] = useState('todas')
  return <CmStack gap="sm">
    <CmButton onClick={() => setOpen(true)}>{detailed ? 'Filtrar chamados' : 'Abrir ficha'}</CmButton>
    {detailed && <CmStack gap="xs" aria-label="Chamados filtrados">
      <CmText size="sm">AT-203 · Terminal fora de serviço · Alta</CmText>
      {priority === 'todas' && <CmText size="sm">AT-214 · Atualização de cadastro · Normal</CmText>}
    </CmStack>}
    <CmDrawer title={detailed ? 'Prioridade dos chamados' : 'Ficha do atendimento'} open={open}
      side={detailed ? 'bottom' : 'right'} onClose={() => setOpen(false)}>
      {detailed ? <CmStack gap="md">
        <CmSelect label="Prioridade" value={priority} onChange={setPriority}
          options={[{ value: 'todas', label: 'Todas' }, { value: 'alta', label: 'Alta' }]} />
        <CmButton onClick={() => setOpen(false)}>Ver chamados</CmButton>
      </CmStack> : <CmText>Protocolo AT-203 · Equipe de suporte</CmText>}
    </CmDrawer>
  </CmStack>
}

function QuickFilter({ detailed = false }: { detailed?: boolean }) {
  const [selected, setSelected] = useState('Todos')
  return <CmPopover align="start" dismissOnEscape trigger={({ ref, toggle, open }) => (
    <CmButton variant="outline" ref={ref} aria-expanded={open} onClick={toggle}>
      {detailed ? `Situação · ${selected}` : 'O que é um pedido em aberto?'}
    </CmButton>
  )}>
    {({ close }) => detailed ? <CmStack gap="xs">
      {['Todos', 'Em aberto', 'Entregues'].map(status => <CmButton key={status} variant="ghost"
        aria-pressed={selected === status} onClick={() => { setSelected(status); close() }}>{status}</CmButton>)}
    </CmStack> : <CmText>Pedido registrado e ainda sem conclusão da entrega.</CmText>}
  </CmPopover>
}

function PortalDetails({ detailed = false }: { detailed?: boolean }) {
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  function close() {
    setOpen(false)
    trigger.current?.focus()
  }
  return <>
    <CmButton ref={trigger} onClick={() => setOpen(true)}>Consultar expedição</CmButton>
    {open && <CmPortal>
      <CmDialog portal={false} open onClose={close} title="Expedição 013" size="sm">
        {detailed ? <CmStack gap="sm">
          <CmBadge tone="success">Conferida</CmBadge>
          <CmText>Galpão B · Doca 3</CmText>
          <CmButton variant="outline" onClick={close}>Voltar à lista</CmButton>
        </CmStack> : <CmText>Separação de 12 volumes no galpão B.</CmText>}
      </CmDialog>
    </CmPortal>}
  </>
}

function FloatingPanel({ placementControl = false }: { placementControl?: boolean }) {
  const [open, setOpen] = useState(false)
  const [corner, setCorner] = useState<'bottom-start' | 'bottom-end'>('bottom-end')
  const trigger = useRef<HTMLButtonElement>(null)
  const focusClose = useCallback((button: HTMLButtonElement | null) => button?.focus(), [])
  const id = useId()
  function close() {
    setOpen(false)
    trigger.current?.focus()
  }
  return <CmStack gap="sm">
    {placementControl && <CmSelect label="Posição na tela" value={corner} onChange={value =>
      setCorner(value === 'bottom-start' ? 'bottom-start' : 'bottom-end')}
      options={[{ value: 'bottom-start', label: 'À esquerda' }, { value: 'bottom-end', label: 'À direita' }]} />}
    <CmButton ref={trigger} aria-expanded={open} onClick={() => setOpen(!open)}>Consultar plantão</CmButton>
    {open && <CmPortalPanel placement={corner} width={260} role="region" aria-labelledby={id}
      onKeyDown={event => { if (event.key === 'Escape') close() }}>
      <CmStack gap="sm">
        <CmText id={id} weight="semibold">Equipe de plantão</CmText>
        <CmText>Atendimento comercial · 8h às 18h</CmText>
        <CmButton ref={focusClose} size="sm" variant="outline" onClick={close}>Fechar consulta</CmButton>
      </CmStack>
    </CmPortalPanel>}
  </CmStack>
}

function OperatorCard({ detailed = false }: { detailed?: boolean }) {
  return <CmHoverCard trigger={<CmButton variant="ghost">Marina Costa</CmButton>}>
    <CmStack gap="xs">
      <CmText weight="semibold">Marina Costa</CmText>
      <CmText size="sm">Operações · Supervisora</CmText>
      {detailed && <CmRow wrap gap="xs"><CmBadge tone="success">Em atendimento</CmBadge><CmBadge>Ramal 214</CmBadge></CmRow>}
    </CmStack>
  </CmHoverCard>
}

export const overlays: Record<string, ComponentExample> = {
  CmDialog: {
    sections: [
      { title: 'Detalhes do pedido', demo: OrderDialog },
      {
        title: 'Edição das instruções de entrega',
        description: 'Envie o foco ao campo de edição e aplique as instruções pelo rodapé.',
        demo: () => <OrderDialog editable />,
      },
    ],
  },
  CmDrawer: {
    sections: [
      { title: 'Ficha em gaveta lateral', demo: FilterDrawer },
      {
        title: 'Filtro de prioridade em gaveta inferior',
        description: 'Use a gaveta inferior para escolher a prioridade dos chamados.',
        demo: () => <FilterDrawer detailed />,
      },
    ],
  },
  CmConfirmDialog: {
    sections: [
      { title: 'Escolha do percurso de leitura', demo: ChoosePath },
      {
        title: 'Percurso guiado com contexto',
        description: 'Ofereça percursos de leitura com contexto e rótulos próprios para a escolha.',
        demo: () => <ChoosePath details />,
      },
    ],
  },
  CmPopover: {
    sections: [
      { title: 'Explicação junto ao acionador', demo: QuickFilter },
      {
        title: 'Seleção de situação no painel flutuante',
        description: 'Aplique uma situação diretamente no painel e devolva o resultado ao acionador.',
        demo: () => <QuickFilter detailed />,
      },
    ],
  },
  CmHoverCard: {
    sections: [
      { title: 'Perfil da operadora', demo: OperatorCard },
      {
        title: 'Perfil com situação e ramal',
        description: 'Consulte situação e ramal ao focar o nome ou passar o ponteiro.',
        demo: () => <OperatorCard detailed />,
      },
    ],
  },
  CmPortal: {
    sections: [
      { title: 'Consulta da expedição', demo: PortalDetails },
      {
        title: 'Ficha de expedição com retorno à lista',
        description: 'Renderize a ficha fora do cartão e retorne o foco à consulta ao fechar.',
        demo: () => <PortalDetails detailed />,
      },
    ],
  },
  CmPortalPanel: {
    sections: [
      { title: 'Consulta flutuante do plantão', demo: FloatingPanel },
      {
        title: 'Escolha do canto da tela',
        description: 'Escolha a posição da consulta flutuante sem deslocar o conteúdo da página.',
        demo: () => <FloatingPanel placementControl />,
      },
    ],
  },
}
