import { useId, useState } from 'react'
import {
  CmAccordion, CmButton, CmCarousel, CmCollapsible, CmInput, CmTabs,
  CmTabsContent, CmTabsList, CmTabsTrigger, CmWizard, useCmToast,
} from '@cosmemilton/ui/client'
import { CmBadge, CmStack, CmText } from '@cosmemilton/ui/server'
import type { ComponentExample } from '../types'

const accountSections = [
  { id: 'cliente', label: 'Cliente', text: 'Aurora Comércio · Unidade Centro' },
  { id: 'pedidos', label: 'Pedidos', text: 'Três pedidos aguardam expedição.' },
  { id: 'cobranca', label: 'Cobrança', text: 'Prazo de pagamento de trinta dias.' },
]

function AccountTabs({ variant = 'default', sections = accountSections, disabled = '', resetDraft = false }: {
  variant?: 'default' | 'folder' | 'modal'
  sections?: typeof accountSections
  disabled?: string
  resetDraft?: boolean
}) {
  return <CmTabs defaultValue={sections[0].id} variant={variant}>
    <CmTabsList>
      {sections.map(section => <CmTabsTrigger key={section.id} value={section.id}
        disabled={section.id === disabled}>{section.label}</CmTabsTrigger>)}
    </CmTabsList>
    {sections.map(section => <CmTabsContent key={section.id} value={section.id} unmountOnHide={resetDraft}>
      <CmStack gap="sm">
        <CmText>{section.text}</CmText>
        {resetDraft && <CmInput label={`Anotação temporária de ${section.label.toLowerCase()}`} />}
      </CmStack>
    </CmTabsContent>)}
  </CmTabs>
}

function OverflowTabs() {
  return <AccountTabs sections={[...accountSections,
    { id: 'notas', label: 'Notas fiscais', text: 'Duas notas emitidas no mês.' },
    { id: 'atendimentos', label: 'Histórico de atendimentos', text: 'Último atendimento na segunda-feira.' },
    { id: 'expedicao', label: 'Expedição e rastreio', text: 'Um volume separado na doca 3.' },
    { id: 'auditoria', label: 'Auditoria', text: 'Cadastro revisado pela equipe comercial.' },
  ]} />
}

function TrainingWizard({ guided = false }: { guided?: boolean }) {
  const [current, setCurrent] = useState('empresa')
  const [name, setName] = useState('')
  const { toast } = useCmToast()
  return <CmWizard currentStep={current} onStepChange={setCurrent}
    orientation={guided ? 'vertical' : 'horizontal'} presentation={guided ? 'default' : 'minimal'}
    canGoNext={!guided || current !== 'empresa' || Boolean(name.trim())} allowStepSelect={!guided}
    steps={[
      { id: 'empresa', title: 'Empresa', content: guided
        ? <CmInput label="Razão social" required value={name} onChange={event => setName(event.target.value)} />
        : <CmText>Reúna a identificação e o contato da empresa.</CmText> },
      { id: 'resumo', title: 'Revisão', content: <CmText>{guided ? `Empresa para revisão · ${name}` : 'Revise a ficha antes de concluir.'}</CmText> },
    ]}
    onFinish={() => {
      toast('Percurso de cadastro concluído.', { tone: 'success' })
      setCurrent('empresa')
      setName('')
    }} />
}

function CatalogAccordion() {
  return <CmAccordion defaultOpen="estoque" items={[
    { id: 'estoque', title: 'Estoque disponível', content: <CmStack gap="xs">
      <CmBadge tone="success">42 unidades</CmBadge><CmText>Depósito central · Corredor A</CmText>
    </CmStack> },
    { id: 'frete', title: 'Entrega', content: 'Despacho em até dois dias úteis.' },
  ]} />
}

function ProductCarousel({ detailed = false }: { detailed?: boolean }) {
  const id = useId()
  const [quantity, setQuantity] = useState(0)
  const products = [
    { id: 'caixas', title: 'Caixas de arquivo', description: 'Conjunto com 10 caixas para documentos.' },
    { id: 'pastas', title: 'Pastas suspensas', description: 'Conjunto com 12 pastas organizadoras.' },
  ]
  return <CmStack gap="sm">
    <CmCarousel height={detailed ? '12rem' : '9rem'} showControls showDots={detailed}
      items={products.map(item => detailed ? { ...item, eyebrow: 'Almoxarifado',
        action: <CmButton size="sm" aria-describedby={id} onClick={() => setQuantity(count => count + 1)}>
          Adicionar um conjunto
        </CmButton> } : item)} />
    {detailed && <CmText id={id} size="sm">Conjuntos na requisição · {quantity}</CmText>}
  </CmStack>
}

export const navigation: Record<string, ComponentExample> = {
  CmAccordion: {
    sections: [
      {
        title: 'Perguntas sobre o pedido',
        demo: () => <CmAccordion items={[
          { id: 'pedido', title: 'Onde encontro meu pedido?', content: 'Consulte o número na lista de pedidos do ERP.' },
          { id: 'prazo', title: 'Qual é o prazo de separação?', content: 'Até dois dias úteis.' },
        ]} />,
      },
      {
        title: 'Detalhes de estoque abertos inicialmente',
        description: 'Abra a seção de estoque por padrão e combine saldo e localização no conteúdo.',
        demo: CatalogAccordion,
      },
    ],
  },
  CmCollapsible: {
    sections: [
      {
        title: 'Detalhes de frete recolhidos',
        demo: () => <CmCollapsible trigger="Detalhes do frete"><CmText>Entrega em até cinco dias úteis.</CmText></CmCollapsible>,
      },
      {
        title: 'Volumes separados abertos inicialmente',
        description: 'Mantenha os detalhes abertos na primeira leitura e deixe o operador recolhê-los.',
        demo: () => <CmCollapsible defaultOpen trigger="Itens separados">
          <CmStack gap="xs"><CmBadge tone="success">3 volumes</CmBadge><CmText>Caixas 101, 102 e 103 na doca 2.</CmText></CmStack>
        </CmCollapsible>,
      },
    ],
  },
  CmCarousel: {
    sections: [
      { title: 'Navegação entre produtos', demo: ProductCarousel },
      {
        title: 'Requisição de produtos pelo carrossel',
        description: 'Percorra produtos e adicione quantidades à requisição a partir de cada slide.',
        demo: () => <ProductCarousel detailed />,
      },
    ],
  },
  CmTabs: {
    sections: [
      { title: 'Abas da ficha do cliente', demo: AccountTabs },
      {
        title: 'Apresentação em pastas',
        description: 'Organize a ficha do cliente em abas com aparência de pastas.',
        demo: () => <AccountTabs variant="folder" />,
      },
    ],
  },
  CmTabsList: {
    sections: [
      { title: 'Lista de três abas', demo: AccountTabs },
      {
        title: 'Lista extensa com rolagem',
        description: 'Experimente a rolagem da lista quando os títulos excedem a largura disponível.',
        demo: OverflowTabs,
      },
    ],
  },
  CmTabsTrigger: {
    sections: [
      { title: 'Seleção de seção', demo: AccountTabs },
      {
        title: 'Seção de cobrança desabilitada',
        description: 'Percorra as seções disponíveis pelo teclado e mantenha Cobrança desabilitada.',
        demo: () => <AccountTabs disabled="cobranca" />,
      },
    ],
  },
  CmTabsContent: {
    sections: [
      { title: 'Conteúdo por seção', demo: AccountTabs },
      {
        title: 'Rascunho temporário por aba',
        description: 'Digite uma anotação e troque de aba para testar a desmontagem do conteúdo inativo.',
        demo: () => <AccountTabs resetDraft />,
      },
    ],
  },
  CmWizard: {
    sections: [
      { title: 'Percurso horizontal', demo: TrainingWizard },
      {
        title: 'Percurso vertical com campo obrigatório',
        description: 'Preencha a razão social para liberar o próximo passo do percurso vertical.',
        demo: () => <TrainingWizard guided />,
      },
    ],
  },
}
