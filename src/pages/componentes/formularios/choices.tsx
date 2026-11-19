import { useId, useState } from 'react'
import {
  CmCheckbox, CmChoiceCard, CmChoiceCardGroup, CmCombobox, CmComboboxMulti,
  CmMultiSelect, CmOptionRow, CmRadioGroup, CmSelect, CmSignalList, CmSwitch,
} from '@cosmemilton/ui/client'
import { CmBadge, CmField, CmNativeSelect, CmRow, CmStack, CmText } from '@cosmemilton/ui/server'
import { Bell, Package, PackageCheck } from '@cosmemilton/ui/icons'
import type { ComponentExample } from '../types'

const teams = [
  { value: 'vendas', label: 'Comercial', description: 'Negociação e propostas', keywords: 'vendas CRM' },
  { value: 'estoque', label: 'Logística', description: 'Expedição e recebimento', keywords: 'estoque produtos' },
  { value: 'suporte', label: 'Atendimento', description: 'Chamados de clientes', keywords: 'suporte ajuda' },
]

const deliveryModes = [
  { value: 'retirada', label: 'Retirada', description: 'Buscar no balcão de atendimento' },
  { value: 'entrega', label: 'Entrega', description: 'Receber no endereço cadastrado' },
]

function SelectTeam({ detailed = false }: { detailed?: boolean }) {
  const [value, setValue] = useState(detailed ? 'vendas' : '')
  return <CmSelect label="Equipe responsável" options={teams} value={value} onChange={setValue}
    placeholder="Escolha uma equipe" clearable={detailed} clearLabel="Limpar equipe"
    renderSelected={detailed ? option => teams.find(team => team.value === option.value)?.description ?? option.label : undefined} />
}

function MultiTeam({ searchable, detailed = false }: { searchable?: boolean; detailed?: boolean }) {
  const [values, setValues] = useState<string[]>(detailed ? ['vendas'] : [])
  const common = { label: 'Equipes participantes', value: values, onChange: setValues, placeholder: 'Selecionar equipes' }
  return (
    <CmStack gap="sm">
      {searchable
        ? <CmComboboxMulti {...common} items={teams} />
        : <CmMultiSelect {...common} options={teams} />}
      {detailed && <CmRow wrap gap="xs" aria-label="Distribuição do atendimento">
        {teams.filter(team => values.includes(team.value)).map(team => (
          <CmBadge key={team.value} tone="info">{team.description}</CmBadge>
        ))}
        {!values.length && <CmText size="sm">Nenhuma equipe na distribuição.</CmText>}
      </CmRow>}
    </CmStack>
  )
}

function RadioDelivery({ detailed = false }: { detailed?: boolean }) {
  const [value, setValue] = useState('retirada')
  const id = useId()
  return <CmStack gap="sm">
    <CmRadioGroup name={id} value={value} onChange={setValue}
      options={detailed ? deliveryModes : deliveryModes.map(({ value, label }) => ({ value, label }))} />
    {detailed && <CmText size="sm">Prazo estimado de {value === 'retirada' ? '2 horas' : '2 dias úteis'}.</CmText>}
  </CmStack>
}

function CarrierGroup({ multiple = false }: { multiple?: boolean }) {
  const id = useId()
  const options = deliveryModes.map(mode => ({
    value: mode.value, title: mode.label, description: mode.description,
    icon: mode.value === 'retirada' ? <Package size={18} /> : <PackageCheck size={18} />,
  }))
  const [value, setValue] = useState('retirada')
  const [enabled, setEnabled] = useState(['retirada'])
  return multiple
    ? <CmChoiceCardGroup multiple name={id} label="Modalidades disponíveis" columns={2}
        options={options} value={enabled} onChange={setEnabled} />
    : <CmChoiceCardGroup name={id} label="Modalidade de envio" options={options} value={value} onChange={setValue} />
}

function NotifyByEmail() {
  const [subscribed, setSubscribed] = useState(false)
  return <CmStack gap="sm">
    <CmCheckbox label="Receber resumo por e-mail" description="Inclui pedidos e entregas do dia."
      checked={subscribed} onChange={event => setSubscribed(event.target.checked)} />
    <CmNativeSelect label="Frequência" disabled={!subscribed}
      options={[{ value: 'dia', label: 'Diária' }, { value: 'semana', label: 'Semanal' }]} />
  </CmStack>
}

function ExpressDelivery() {
  const [express, setExpress] = useState(false)
  return <CmChoiceCard multiple title="Frete expresso" description="Entrega até o próximo dia útil."
    icon={<PackageCheck size={20} />} meta={<CmBadge tone={express ? 'success' : 'info'}>{express ? 'Incluído' : '+ R$ 18'}</CmBadge>}
    checked={express} onCheckedChange={setExpress} />
}

function ComboCustomer() {
  const [value, setValue] = useState('estoque')
  const target = teams.find(team => team.value === value)
  return <CmStack gap="sm">
    <CmCombobox label="Encaminhar chamado" placeholder="Pesquise por nome ou atribuição"
      dropdownSizing="content" selectedDisplay="label" value={value} items={teams}
      onChange={item => setValue(item?.value ?? '')} />
    {target && <CmText size="sm">Área de destino · {target.description}</CmText>}
  </CmStack>
}

function CustomPreference() {
  const [frequency, setFrequency] = useState('dia')
  return <CmOptionRow icon={<Bell size={18} />} title="Resumo de pedidos"
    description="Intervalo entre os resumos da equipe."
    control={() => <CmSelect label="Periodicidade" value={frequency} onChange={setFrequency}
      options={[{ value: 'dia', label: 'Diário' }, { value: 'semana', label: 'Semanal' }]} />} />
}

function NetworkChoice({ detailed = false }: { detailed?: boolean }) {
  const [network, setNetwork] = useState<string | null>('principal')
  const name = useId()
  const items = [
    { id: 'principal', label: 'Aurora', signal: 91, locked: true },
    { id: 'visitas', label: 'Visitantes', signal: 53, locked: false },
  ]
  return <CmSignalList name={name} label="Rede da unidade" value={network} onChange={setNetwork}
    items={detailed ? [...items, { id: 'reserva', label: 'Rede de manutenção', signal: 20, disabled: true }] : items}
    signalLabel={signal => `Intensidade de ${signal}%`} lockedLabel="Protegida por senha" />
}

function ShiftSwitch({ detailed = false }: { detailed?: boolean }) {
  const [available, setAvailable] = useState(false)
  const id = useId()
  return <CmField htmlFor={id} label="Aceitar novos chamados" layout="inline">
    <CmRow gap="sm" align="center">
      <CmSwitch id={id} checked={available} onCheckedChange={setAvailable} />
      {detailed && <CmBadge tone={available ? 'success' : 'default'}>{available ? 'Disponível' : 'Em pausa'}</CmBadge>}
    </CmRow>
  </CmField>
}

export const choices: Record<string, ComponentExample> = {
  CmCheckbox: {
    sections: [
      { title: 'Inclusão de itens arquivados', demo: () => <CmCheckbox label="Incluir itens arquivados" /> },
      {
        title: 'Resumo por e-mail com frequência de envio',
        description: 'A seleção libera a frequência de envio do resumo.',
        demo: NotifyByEmail,
      },
    ],
  },
  CmChoiceCard: {
    sections: [
      { title: 'Embalagem opcional', demo: () => <CmChoiceCard multiple title="Embalagem para presente" /> },
      {
        title: 'Frete expresso com preço e ícone',
        description: 'Combine preço, ícone e seleção no mesmo cartão de frete.',
        demo: ExpressDelivery,
      },
    ],
  },
  CmChoiceCardGroup: {
    sections: [
      { title: 'Uma modalidade de envio', demo: CarrierGroup },
      {
        title: 'Seleção de várias modalidades',
        description: 'Permita mais de uma modalidade com seleção múltipla e colunas responsivas.',
        demo: () => <CarrierGroup multiple />,
      },
    ],
  },
  CmCombobox: {
    sections: [
      {
        title: 'Busca por equipe',
        demo: () => <CmCombobox label="Equipe" items={teams} placeholder="Buscar equipe" />,
      },
      {
        title: 'Busca por atribuição da equipe',
        description: 'Busque pela atribuição da equipe e veja o destino selecionado.',
        demo: ComboCustomer,
      },
    ],
  },
  CmComboboxMulti: {
    sections: [
      { title: 'Busca com seleção múltipla', demo: () => <MultiTeam searchable /> },
      {
        title: 'Equipes participantes do chamado',
        description: 'Pesquise por atribuição e monte a lista de equipes que vão atender o chamado.',
        demo: () => <MultiTeam searchable detailed />,
      },
    ],
  },
  CmMultiSelect: {
    sections: [
      { title: 'Seleção de equipes', demo: () => <MultiTeam /> },
      {
        title: 'Distribuição do atendimento entre equipes',
        description: 'Distribua um atendimento entre equipes e acompanhe as atribuições escolhidas.',
        demo: () => <MultiTeam detailed />,
      },
    ],
  },
  CmOptionRow: {
    sections: [
      {
        title: 'Preferência de anexos',
        demo: () => <CmOptionRow title="Incluir anexos" description="Acrescenta os comprovantes ao relatório." />,
      },
      {
        title: 'Preferência com seletor de periodicidade',
        description: 'Substitua o interruptor padrão por um seletor de periodicidade.',
        demo: CustomPreference,
      },
    ],
  },
  CmRadioGroup: {
    sections: [
      { title: 'Escolha da modalidade de entrega', demo: RadioDelivery },
      {
        title: 'Prazo conforme a modalidade',
        description: 'Descreva os meios de entrega e calcule o prazo conforme a escolha.',
        demo: () => <RadioDelivery detailed />,
      },
    ],
  },
  CmSelect: {
    sections: [
      { title: 'Equipe responsável', demo: SelectTeam },
      {
        title: 'Seleção formatada com opção de limpar',
        description: 'Formate o valor escolhido com a atribuição da equipe e permita limpar a seleção.',
        demo: () => <SelectTeam detailed />,
      },
    ],
  },
  CmSignalList: {
    sections: [
      { title: 'Seleção de rede', demo: NetworkChoice },
      {
        title: 'Intensidade, proteção e disponibilidade',
        description: 'Mostre a intensidade em porcentagem, redes protegidas e redes indisponíveis.',
        demo: () => <NetworkChoice detailed />,
      },
    ],
  },
  CmSwitch: {
    sections: [
      { title: 'Disponibilidade do plantão', demo: ShiftSwitch },
      {
        title: 'Disponibilidade com descrição do estado',
        description: 'Vincule a disponibilidade ao controle e identifique por texto os dois estados.',
        demo: () => <ShiftSwitch detailed />,
      },
    ],
  },
}
