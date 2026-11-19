import { useState } from 'react'
import { CmAvatar, CmButton, CmCodeBlock, CmProgress } from '@cosmemilton/ui/client'
import {
  CmBadge, CmCard, CmGridContainer, CmIcon, CmIconBadge, CmItem, CmKbd, CmMetricCard,
  CmRow, CmStack, CmSummaryList, CmText, CmTimeline,
} from '@cosmemilton/ui/server'
import { Activity, CalendarDays, CheckCheck, Package, UsersRound } from '@cosmemilton/ui/icons'

export const avatar = {
  sections: [
    { title: 'Avatar com iniciais', demo: () => <CmAvatar fallback="MC" alt="Marina Costa" /> },
    {
      title: 'Responsáveis com nome e função',
      description: 'Identifique cada responsável pela combinação de iniciais, nome e função.',
      demo: () => <CmStack gap="sm">
        {[{ nome: 'Marina Costa', iniciais: 'MC', cargo: 'Coordenação' }, { nome: 'Ivo Lima', iniciais: 'IL', cargo: 'Operações' }].map(pessoa =>
          <CmRow key={pessoa.nome} gap="sm" align="center">
            <CmAvatar size="lg" fallback={pessoa.iniciais} alt={pessoa.nome} /><CmItem title={pessoa.nome} description={pessoa.cargo} />
          </CmRow>)}
      </CmStack>,
    },
  ],
}

export const selo = {
  sections: [
    { title: 'Situação ativa', demo: () => <CmBadge tone="success">Ativo</CmBadge> },
    {
      title: 'Etapas da entrega por tom e variante',
      description: 'Combine texto, tom e variante para distinguir as etapas de uma entrega.',
      demo: () => <CmRow wrap gap="sm">
        <CmBadge variant="outline" tone="info">Em análise</CmBadge><CmBadge tone="warning">Aguardando coleta</CmBadge>
        <CmBadge variant="solid" tone="success">Entregue</CmBadge>
      </CmRow>,
    },
  ],
}

function ContractCard() {
  return <CmCard><CmItem title="Contrato de manutenção" description="Vigência de janeiro a dezembro" /></CmCard>
}

function RenewalCard() {
  return <CmCard variant="gradient" tone="primary" pattern="orbits"
    header={<CmText as="h3" tone="inherit" size="lg" weight="bold">Renovação de contratos</CmText>}
    aside={<CmBadge>Trimestre</CmBadge>}
    footer={<CmProgress value={75} label="Contratos renovados" barThickness="sm" tone="inherit" />}>
    <CmText tone="inherit">18 dos 24 contratos já foram renovados.</CmText>
  </CmCard>
}

function CardSurfaces() {
  const surfaces = ['surface', 'soft', 'outline', 'ghost', 'solid', 'gradient'] as const
  return <CmGridContainer minColumnWidth="min(100%, 10rem)" autoFit gap="sm">
    {surfaces.map(variant => <CmCard key={variant} variant={variant} tone="primary">
      <CmText as="code" family="mono" tone="inherit">{variant}</CmText>
    </CmCard>)}
  </CmGridContainer>
}

function CardPatterns() {
  const patterns = [
    ['orbits', 'Órbitas'], ['connections', 'Conexões'], ['bricks', 'Tijolos'], ['puzzle', 'Quebra-cabeça'],
  ] as const
  return <CmGridContainer minColumnWidth="min(100%, 13rem)" autoFit gap="sm">
    {patterns.map(([pattern, label]) => <CmCard key={pattern} variant="gradient" tone="primary" pattern={pattern} padding="lg">
      <CmStack gap="xs">
        <CmText tone="inherit" weight="bold">{label}</CmText>
        <CmText as="code" family="mono" size="sm" tone="inherit">{pattern}</CmText>
      </CmStack>
    </CmCard>)}
  </CmGridContainer>
}

export const cartao = {
  sections: [
    { title: 'Resumo do contrato', demo: ContractCard },
    { title: 'Destaque com cabeçalho, lateral e rodapé', demo: RenewalCard },
    { title: 'Superfícies', description: 'Compare as seis opções de variant com o mesmo tom primário.', demo: CardSurfaces, wide: true },
    { title: 'Padrões de fundo', description: 'A propriedade pattern aplica o desenho atrás do conteúdo.', demo: CardPatterns, wide: true },
  ],
}

export const codigo = {
  sections: [
    {
      title: 'Trecho em JSON',
      demo: () => <CmCodeBlock language="json" copyable={false} code={'{ "situacao": "Em análise" }'} />,
    },
    {
      title: 'Arquivo identificado com ação de copiar',
      description: 'Identifique o arquivo e copie o exemplo pelo controle integrado.',
      demo: () => <CmCodeBlock filename="pedido.ts" language="tsx" copyable copyLabel="Copiar pedido" copiedLabel="Copiado"
      code={'const pedido = {\n  numero: 1048,\n  cliente: "Estúdio Aquarela",\n  total: 2600,\n}'} />,
    },
  ],
}

export const icone = {
  sections: [
    { title: 'Ícone de estoque', demo: () => <CmIcon name="lucide:boxes" title="Estoque" size={28} /> },
    {
      title: 'Ícones com os nomes dos módulos',
      description: 'Associe ícones locais a rótulos de módulos e sinalize os ícones decorativos aos leitores de tela.',
      demo: () => <CmRow wrap gap="lg">
        {[{ icone: 'lucide:clipboard-list', rotulo: 'Pedidos' }, { icone: 'lucide:users', rotulo: 'Clientes' },
          { icone: 'lucide:chart-column', rotulo: 'Receita' }].map(({ icone, rotulo }) =>
          <CmRow key={icone} gap="xs" align="center"><CmIcon name={icone} size={22} aria-hidden /><CmText>{rotulo}</CmText></CmRow>)}
      </CmRow>,
    },
  ],
}

export const iconeDeStatus = {
  sections: [
    {
      title: 'Identificação da agenda',
      demo: () => <CmIconBadge tone="info" icon={<CalendarDays size={16} aria-hidden />} aria-label="Agenda" role="img" />,
    },
    {
      title: 'Ícones coloridos por etapa',
      description: 'Destaque visualmente os ícones de cada etapa com o mesmo tom dos seus indicadores.',
      demo: () => <CmRow wrap gap="lg">
        <CmRow gap="sm" align="center"><CmIconBadge tone="info" size="md" icon={<Package size={18} aria-hidden />} /><CmText>Separação</CmText></CmRow>
        <CmRow gap="sm" align="center"><CmIconBadge tone="success" size="md" icon={<CheckCheck size={18} aria-hidden />} /><CmText>Entrega concluída</CmText></CmRow>
      </CmRow>,
    },
  ],
}

export const item = {
  sections: [
    {
      title: 'Ficha de cliente',
      demo: () => <CmItem title="Aurora Comércio" description="Cliente do varejo" />,
    },
    {
      title: 'Visita técnica com situação e horário',
      description: 'Apresente a situação como metadado e reserve a descrição para a janela de atendimento.',
      demo: () => <CmItem title="Instalação da rede" description="Unidade Benfica · Visita das 9h às 11h"
      meta={<CmBadge tone="info">Agendada</CmBadge>} />,
    },
  ],
}

function ConsultaTeclado() {
  const [aberta, setAberta] = useState(false)
  return <CmStack gap="sm" align="start">
    <CmRow gap="xs" align="center" wrap><CmText size="sm">Com o botão em foco, use</CmText><CmKbd>Enter</CmKbd><CmText size="sm">ou</CmText><CmKbd>Espaço</CmKbd></CmRow>
    <CmButton variant="outline" aria-expanded={aberta} onClick={() => setAberta(!aberta)}>{aberta ? 'Ocultar detalhes' : 'Ver detalhes do pedido'}</CmButton>
    {aberta && <CmItem title="Pedido #1048" description="Separação concluída para retirada." />}
  </CmStack>
}

export const tecla = {
  sections: [
    {
      title: 'Indicação de tecla',
      demo: () => <CmRow gap="sm" align="center"><CmKbd>Tab</CmKbd><CmText>Avançar o foco</CmText></CmRow>,
    },
    {
      title: 'Acionamento de detalhes pelo teclado',
      description: 'Mostre as teclas que acionam o botão de detalhes e experimente a ação pelo teclado.',
      demo: ConsultaTeclado,
    },
  ],
}

export const indicador = {
  sections: [
    {
      title: 'Contagem de contratos ativos',
      demo: () => <CmMetricCard title="Contratos ativos" value="84" />,
    },
    {
      title: 'Receita recorrente com tendência',
      description: 'Inclua tendência formatada, ícone e contexto de faturamento no rodapé.',
      demo: () => <CmMetricCard title="Receita recorrente" value="R$ 48.200" tone="primary" variant="gradient"
      icon={<Activity aria-hidden size={22} />} trend={{ value: 8.4, formattedValue: '+8,4%', label: 'sobre o mês anterior' }}
      footer="32 contratos faturados no período" />,
    },
  ],
}

export const resumo = {
  sections: [
    {
      title: 'Identificação do pedido',
      demo: () => <CmSummaryList items={[{ label: 'Cliente', value: 'Estúdio Aquarela' }, { label: 'Pedido', value: '#1048' }]} />,
    },
    {
      title: 'Composição do total com divisórias',
      description: 'Separe os lançamentos com divisórias e destaque o total com ênfase e cor do tema.',
      demo: () => <CmSummaryList divided items={[
        { label: 'Produtos', value: 'R$ 2.450,00' }, { label: 'Entrega', value: 'R$ 150,00' },
        { label: 'Total do pedido', value: 'R$ 2.600,00', emphasis: true, tone: 'primary' },
      ]} />,
    },
  ],
}

export const texto = {
  sections: [
    { title: 'Texto de leitura', demo: () => <CmText>Visitas agendadas para esta semana.</CmText> },
    {
      title: 'Título, descrição e código de serviço',
      description: 'Organize a hierarquia com um título semântico, descrição e identificador monoespaçado.',
      demo: () => <CmStack gap="xs">
        <CmText as="h3" family="heading" size="xl" weight="bold" tracking="tight" wrap="balance">Acompanhamento da operação</CmText>
        <CmText size="sm" tone="muted">Resumo dos atendimentos em campo.</CmText>
        <CmText as="code" size="sm" family="mono">OS-0128</CmText>
      </CmStack>,
    },
  ],
}

export const historico = {
  sections: [
    {
      title: 'Horários do pedido',
      demo: () => <CmTimeline items={[{ label: '09h', title: 'Pedido recebido' }, { label: '11h', title: 'Pagamento conciliado' }]} />,
    },
    {
      title: 'Etapas conectadas com ícones e cores',
      description: 'Conecte os eventos com horários, ícones e tons que identificam cada fase.',
      demo: () => <CmTimeline variant="connected" items={[
        { label: '09h00', title: 'Entrada', description: 'Aurora Comércio enviou o pedido.', marker: <UsersRound size={16} />, tone: 'info' },
        { label: '11h15', title: 'Separação', description: '4 itens conferidos.', marker: <Package size={16} />, tone: 'primary' },
        { label: '14h30', title: 'Entrega', description: 'Recebido na unidade Benfica.', marker: <CheckCheck size={16} />, tone: 'success' },
      ]} />,
    },
  ],
}
