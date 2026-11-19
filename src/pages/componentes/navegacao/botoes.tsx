import { useEffect, useRef, useState } from 'react'
import { CmButton, CmCheckbox, useCmToast, type CmButtonProps } from '@cosmemilton/ui/client'
import { CmNativeSelect, CmRow, CmStack, CmText } from '@cosmemilton/ui/server'
import { ArrowRight, Check, PackageMinus, Plus } from '@cosmemilton/ui/icons'
import type { ExampleSection } from '../types'

type Sample = {
  label: string
  props: Pick<CmButtonProps, 'variant' | 'tone' | 'size'>
}

const variants: Sample[] = [
  { label: 'Sólido', props: { variant: 'solid' } },
  { label: 'Contorno', props: { variant: 'outline' } },
  { label: 'Suave', props: { variant: 'soft' } },
  { label: 'Superfície', props: { variant: 'surface' } },
  { label: 'Fantasma', props: { variant: 'ghost' } },
  { label: 'Link', props: { variant: 'link' } },
  { label: 'Simples', props: { variant: 'plain' } },
]

const tones: Sample[] = [
  { label: 'Neutro', props: { tone: 'default' } },
  { label: 'Primário', props: { tone: 'primary' } },
  { label: 'Secundário', props: { tone: 'secondary' } },
  { label: 'Destaque', props: { tone: 'accent' } },
  { label: 'Sucesso', props: { tone: 'success' } },
  { label: 'Informação', props: { tone: 'info' } },
  { label: 'Atenção', props: { tone: 'warning' } },
  { label: 'Perigo', props: { tone: 'danger' } },
]

const sizes: Sample[] = [
  { label: 'Extra pequeno', props: { size: 'xs' } },
  { label: 'Pequeno', props: { size: 'sm' } },
  { label: 'Médio', props: { size: 'md' } },
  { label: 'Grande', props: { size: 'lg' } },
  { label: 'Extra grande', props: { size: 'xl' } },
]

function Samples({ options, group }: { options: Sample[]; group: string }) {
  const [selected, setSelected] = useState(options[0])
  const attributes = Object.entries(selected.props).map(([key, value]) => `${key}="${value}"`).join(' ')
  return (
    <CmStack gap="md">
      <CmRow role="group" aria-label={group} gap="sm" align="center" wrap>
        {options.map(option => (
          <CmButton key={option.label} tone="primary" {...option.props}
            aria-pressed={selected === option} onClick={() => setSelected(option)}>
            {option.label}
          </CmButton>
        ))}
      </CmRow>
      <CmText as="code" family="mono" size="sm" tone="muted" role="status" wrap="anywhere">{attributes}</CmText>
    </CmStack>
  )
}

function ShapePreview() {
  const [shape, setShape] = useState<NonNullable<CmButtonProps['shape']>>('pill')
  const [wide, setWide] = useState(false)
  const [following, setFollowing] = useState(false)
  return (
    <CmStack gap="md">
      <CmRow align="center" gap="md" wrap>
        <CmNativeSelect label="Formato" value={shape} options={[
          { value: 'default', label: 'Padrão' }, { value: 'pill', label: 'Pílula' }, { value: 'square', label: 'Quadrado' },
        ]} onChange={event => {
          const value = event.target.value
          if (value === 'default' || value === 'pill' || value === 'square') setShape(value)
        }} />
        <CmCheckbox label="Ocupar toda a largura" checked={wide} onChange={event => setWide(event.target.checked)} />
      </CmRow>
      <CmRow>
        <CmButton shape={shape} fullWidth={wide} tone="primary" variant="outline"
          aria-pressed={following} onClick={() => setFollowing(!following)}>
          {following ? 'Acompanhando pedido' : 'Acompanhar pedido'}
        </CmButton>
      </CmRow>
    </CmStack>
  )
}

function OrderUnits() {
  const [units, setUnits] = useState(1)
  const [review, setReview] = useState(false)
  return (
    <CmStack gap="md">
      <CmRow gap="sm" wrap align="center">
        <CmButton tone="primary" icon={<Plus size={16} aria-hidden="true" />} onClick={() => setUnits(value => value + 1)}>
          Adicionar unidade
        </CmButton>
        <CmButton iconOnly variant="outline" aria-label="Retirar uma unidade" title="Retirar uma unidade"
          icon={<PackageMinus size={16} aria-hidden="true" />} disabled={units === 0} onClick={() => setUnits(value => value - 1)} />
        <CmButton variant="ghost" trailingIcon={<ArrowRight size={16} aria-hidden="true" />}
          aria-expanded={review} onClick={() => setReview(!review)}>{review ? 'Ocultar resumo' : 'Ver resumo'}</CmButton>
      </CmRow>
      <CmText role="status">{units} {units === 1 ? 'unidade' : 'unidades'} no pedido</CmText>
      {review && <CmText size="sm" tone="muted">Pedido 1048 · Retirada no balcão · R$ {(units * 25).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</CmText>}
    </CmStack>
  )
}

function ApproveOrder() {
  const [state, setState] = useState<'ready' | 'saving' | 'done'>('ready')
  const timer = useRef<number | undefined>(undefined)
  const { toast } = useCmToast()

  useEffect(() => () => window.clearTimeout(timer.current), [])

  function approve() {
    setState('saving')
    timer.current = window.setTimeout(() => {
      setState('done')
      toast('Pedido de exemplo aprovado.', { tone: 'success' })
    }, 900)
  }

  return (
    <CmRow gap="sm" align="center" wrap>
      <CmButton tone="primary" icon={<Check size={16} aria-hidden="true" />} loading={state === 'saving'}
        loadingLabel="Aprovando pedido…" disabled={state === 'done'} onClick={approve}>
        {state === 'done' ? 'Pedido aprovado' : 'Aprovar pedido'}
      </CmButton>
      <CmButton variant="outline" disabled={state !== 'done'} onClick={() => setState('ready')}>Reiniciar exemplo</CmButton>
    </CmRow>
  )
}

export const buttonSections: ExampleSection[] = [
  { title: 'Estilos', description: 'Selecione um botão para conferir o valor de variant.', demo: () => <Samples options={variants} group="Estilos de botão" /> },
  { title: 'Tons semânticos', description: 'Confira as cores da paleta do tema atual.', demo: () => <Samples options={tones} group="Tons do botão" /> },
  { title: 'Tamanhos', description: 'Compare as cinco alturas disponíveis.', demo: () => <Samples options={sizes} group="Tamanhos do botão" /> },
  { title: 'Formato e largura', description: 'Ajuste o formato e a largura do botão de acompanhamento.', demo: ShapePreview },
  { title: 'Ícones e rótulos', description: 'Ajuste a quantidade e abra o resumo do pedido.', demo: OrderUnits },
  { title: 'Estados de uma ação', description: 'A aprovação simulada bloqueia novos cliques durante o processamento.', demo: ApproveOrder },
]
