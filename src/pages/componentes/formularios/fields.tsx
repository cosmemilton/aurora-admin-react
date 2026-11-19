import { useId, useState } from 'react'
import { CmButton, CmInput, CmInputOTP, CmTextarea, useCmToast } from '@cosmemilton/ui/client'
import {
  CmBadge, CmField, CmInputGroup, CmLabel, CmNativeInput, CmNativeSelect,
  CmPasswordStrength, CmStack, CmText,
} from '@cosmemilton/ui/server'
import { PackageSearch, UserRound } from '@cosmemilton/ui/icons'
import type { ComponentExample } from '../types'

const periods = [
  { value: '7', label: 'Últimos 7 dias' },
  { value: '30', label: 'Últimos 30 dias' },
  { value: '90', label: 'Últimos 90 dias' },
]

function FieldReference({ inline = false }: { inline?: boolean }) {
  const id = useId()
  return <CmField label="Referência do pedido" htmlFor={id} layout={inline ? 'inline' : 'vertical'}
    labelHint={inline ? <CmBadge>Opcional</CmBadge> : undefined}>
    <CmInput id={id} placeholder="Ex. PED-1024" />
  </CmField>
}

function OptionalLabel({ optional = false }: { optional?: boolean }) {
  const id = useId()
  return <CmStack gap="xs">
    <CmLabel htmlFor={id} optional={optional}>Nome de exibição</CmLabel>
    <CmInput id={id} placeholder={optional ? 'Como o cliente prefere ser chamado' : 'Nome do cliente'} />
  </CmStack>
}

function ProductName() {
  return <CmInput label="Nome do produto" placeholder="Ex. Monitor" />
}

function InputDensities() {
  const densities = [['compact', 'Compacta'], ['default', 'Padrão'], ['comfortable', 'Confortável']] as const
  return <CmStack gap="sm">
    {densities.map(([density, label]) => <CmInput key={density} density={density}
      label={label} placeholder={`density="${density}"`} />)}
  </CmStack>
}

function InputAdornments() {
  const [visible, setVisible] = useState(false)
  const toggle = <CmButton type="button" variant="ghost" size="sm" onClick={() => setVisible(value => !value)}>
    {visible ? 'Ocultar senha' : 'Mostrar senha'}
  </CmButton>
  return <CmInput label="Senha de demonstração" type={visible ? 'text' : 'password'} autoComplete="off"
    defaultValue="aurora-exemplo" startIcon={<UserRound aria-hidden size={16} />} endButton={toggle} />
}

function InputStates() {
  return <CmStack gap="sm">
    <CmInput label="Código do produto" value="PROD-1048" readOnly />
    <CmInput label="Código da importação" disabled placeholder="Indisponível para cadastro manual" />
  </CmStack>
}

function NumericInputs() {
  return <CmStack gap="sm">
    <CmInput label="Quantidade de caixas" numeric="integer" placeholder="Ex. 12" />
    <CmInput label="Peso por caixa (kg)" numeric="decimal" placeholder="Ex. 2,75" />
  </CmStack>
}

function ProductSearch() {
  const [query, setQuery] = useState('')
  const products = ['Monitor de 24 polegadas', 'Suporte de monitor', 'Teclado sem fio']
  const matches = products.filter(product => product.toLocaleLowerCase('pt-BR').includes(query.trim().toLocaleLowerCase('pt-BR')))
  return <CmStack gap="sm">
    <CmInput label="Pesquisar no estoque" placeholder="Ex. monitor" startIcon={<PackageSearch aria-hidden size={18} />}
      clearable clearLabel="Limpar pesquisa" onClear={() => setQuery('')}
      value={query} onChange={event => setQuery(event.target.value)} />
    <CmText size="sm">{matches.join(' · ') || 'Nenhum produto encontrado.'}</CmText>
  </CmStack>
}

function PriceGroup({ estimate = false }: { estimate?: boolean }) {
  const id = useId()
  const [price, setPrice] = useState('20')
  const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
  return <CmStack gap="xs">
    <CmLabel htmlFor={id}>Preço unitário</CmLabel>
    <CmInputGroup prefix="R$" suffix={estimate ? '/ un.' : undefined}>
      <CmInput id={id} type="number" min={0} step="0.01" value={price} onChange={event => setPrice(event.target.value)} />
    </CmInputGroup>
    {estimate && <CmText size="sm">Lote com 12 unidades · {currency.format(Number(price) * 12)}</CmText>}
  </CmStack>
}

function VerificationCode({ verify = false }: { verify?: boolean }) {
  const [code, setCode] = useState('')
  const { toast } = useCmToast()
  return <CmStack gap="sm">
    <CmField label={verify ? 'Código do pedido' : 'Código de acesso'}>
      <CmInputOTP length={4} value={code} onChange={setCode} />
    </CmField>
    {verify && <>
      <CmText size="sm">Use o código de demonstração 2048.</CmText>
      <CmButton type="button" disabled={code.length !== 4}
        onClick={() => toast(code === '2048' ? 'Pedido 2048 localizado.' : 'Confira os quatro caracteres.', {
          tone: code === '2048' ? 'success' : 'warning',
        })}>Localizar pedido</CmButton>
    </>}
  </CmStack>
}

function DateRange() {
  const [start, setStart] = useState('2026-06-01')
  const [end, setEnd] = useState('2026-06-30')
  return <CmStack gap="sm">
    <CmNativeInput label="Data inicial" type="date" value={start} max={end || undefined}
      onChange={event => setStart(event.target.value)} />
    <CmNativeInput label="Data final" type="date" value={end} min={start || undefined}
      onChange={event => setEnd(event.target.value)} />
  </CmStack>
}

function DependentSelects() {
  const stations: Record<string, { value: string; label: string }[]> = {
    comercial: [{ value: 'rec', label: 'Recepção' }, { value: 'sala', label: 'Sala de vendas' }],
    logistica: [{ value: 'est', label: 'Estoque' }, { value: 'exp', label: 'Expedição' }],
  }
  const [area, setArea] = useState('comercial')
  return <CmStack gap="sm">
    <CmNativeSelect label="Área" value={area} onChange={event => setArea(event.target.value)}
      options={[{ value: 'comercial', label: 'Comercial' }, { value: 'logistica', label: 'Logística' }]} />
    <CmNativeSelect key={area} label="Local de atendimento" options={stations[area]} />
  </CmStack>
}

function PasswordMeter({ hints = false }: { hints?: boolean }) {
  const [sample, setSample] = useState('')
  return <CmStack gap="sm">
    <CmInput type="password" label="Senha de exemplo" value={sample} autoComplete="new-password"
      onChange={event => setSample(event.target.value)} />
    <CmPasswordStrength value={sample} minLength={hints ? 12 : 8} showHints={hints}
      meterLabel="Força da senha de exemplo" />
  </CmStack>
}

function LimitedNote() {
  const [note, setNote] = useState('')
  const limit = 120
  return <CmTextarea label="Instruções de entrega" rows={3} value={note} maxLength={limit}
    helperText={`${limit - note.length} caracteres disponíveis`} onChange={event => setNote(event.target.value)} />
}

export const fields: Record<string, ComponentExample> = {
  CmField: {
    sections: [
      { title: 'Rótulo acima do campo', demo: FieldReference },
      {
        title: 'Rótulo ao lado de um campo opcional',
        description: 'Alinhe o rótulo e o campo na horizontal e sinalize o preenchimento opcional.',
        demo: () => <FieldReference inline />,
      },
    ],
  },
  CmLabel: {
    sections: [
      { title: 'Rótulo associado ao campo', demo: OptionalLabel },
      {
        title: 'Indicação de preenchimento opcional',
        description: 'Associe o rótulo ao controle e apresente o indicador opcional.',
        demo: () => <OptionalLabel optional />,
      },
    ],
  },
  CmInput: {
    sections: [
      { title: 'Nome do produto', demo: ProductName },
      { title: 'Busca no estoque com ação de limpar', demo: ProductSearch },
      { title: 'Densidades do campo', demo: InputDensities },
      { title: 'Leitura e edição desabilitada', description: 'O código do produto aceita foco e cópia. O código da importação está desabilitado.', demo: InputStates },
      { title: 'Ícone inicial e botão de visibilidade', demo: InputAdornments },
      { title: 'Entrada de inteiros e decimais', description: 'Com numeric, a quantidade aceita dígitos e o peso admite um separador decimal.', demo: NumericInputs },
    ],
  },
  CmInputGroup: {
    sections: [
      { title: 'Preço com prefixo de moeda', demo: PriceGroup },
      {
        title: 'Preço por unidade e cálculo do lote',
        description: 'Combine moeda e unidade no mesmo campo e calcule o valor do lote.',
        demo: () => <PriceGroup estimate />,
      },
    ],
  },
  CmInputOTP: {
    sections: [
      { title: 'Código de quatro posições', demo: VerificationCode },
      {
        title: 'Consulta de pedido por código completo',
        description: 'Libere a pesquisa apenas depois de preencher as quatro posições.',
        demo: () => <VerificationCode verify />,
      },
    ],
  },
  CmNativeInput: {
    sections: [
      { title: 'Data de emissão', demo: () => <CmNativeInput type="date" label="Data de emissão" /> },
      {
        title: 'Intervalo com datas mínima e máxima',
        description: 'Vincule as datas inicial e final com limites nativos do navegador.',
        demo: DateRange,
      },
    ],
  },
  CmNativeSelect: {
    sections: [
      { title: 'Seleção de período', demo: () => <CmNativeSelect label="Período" options={periods} /> },
      {
        title: 'Seletores dependentes de área e local',
        description: 'Recalcule os locais disponíveis ao escolher a área de atendimento.',
        demo: DependentSelects,
      },
    ],
  },
  CmPasswordStrength: {
    sections: [
      { title: 'Medidor de força da senha', demo: PasswordMeter },
      {
        title: 'Comprimento mínimo e sugestões',
        description: 'Exija doze caracteres e acompanhe as sugestões da biblioteca a cada alteração.',
        demo: () => <PasswordMeter hints />,
      },
    ],
  },
  CmTextarea: {
    sections: [
      { title: 'Observações do pedido', demo: () => <CmTextarea label="Observações do pedido" rows={3} /> },
      {
        title: 'Instruções com contador de caracteres',
        description: 'Mostre quantos caracteres ainda cabem nas instruções de entrega.',
        demo: LimitedNote,
      },
    ],
  },
}
