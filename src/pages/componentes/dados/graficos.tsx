import { useState } from 'react'
import { CmBarChart, CmComparisonLineChart, CmLineChart, CmRatioBar, CmSlider } from '@cosmemilton/ui/client'
import {
  CmChartFrame, CmDonutChart, CmGauge, CmNativeSelect, CmSignalBars,
  CmStack, CmSummaryList, CmText, type CmChartTone,
} from '@cosmemilton/ui/server'

const etapas: { id: string; label: string; value: number; tone: CmChartTone }[] = [
  { id: 'contato', label: 'Primeiro contato', value: 42, tone: 'info' },
  { id: 'proposta', label: 'Proposta', value: 28, tone: 'primary' },
  { id: 'contrato', label: 'Contrato', value: 14, tone: 'success' },
]

const semanas = [
  { id: 'sem1', label: 'Sem. 1', left: 8200, right: 12 },
  { id: 'sem2', label: 'Sem. 2', left: 9100, right: 16 },
  { id: 'sem3', label: 'Sem. 3', left: 7900, right: 13 },
  { id: 'sem4', label: 'Sem. 4', left: 12300, right: 21 },
]
const receita = semanas.map(({ label, left }) => ({ label, value: left }))
const pedidos = semanas.map(({ label, right }) => ({ label, value: right }))
const reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })

export const barras = {
  sections: [
    {
      title: 'Oportunidades em barras verticais',
      demo: () => <CmBarChart title="Oportunidades por etapa" data={etapas} height={160} />,
    },
    {
      title: 'Barras horizontais com valores e legenda',
      description: 'Distribua barras horizontais por etapa, controle a espessura e exiba as cores na legenda.',
      demo: () => (
        <CmBarChart title="Pipeline comercial" data={etapas} orientation="horizontal" barThickness="sm"
          height={180} showValues legend legendPosition="footer" legendLayout="list"
          accessibleTableLabel="Quantidade de oportunidades por etapa" />
      ),
    },
  ],
}

function Evolucao() {
  const [metrica, setMetrica] = useState('receita')
  const emReais = metrica === 'receita'
  return (
    <CmLineChart
      title={emReais ? 'Receita semanal' : 'Pedidos por semana'} height={180} curve="smooth"
      data={emReais ? receita : pedidos} tone={emReais ? 'primary' : 'success'}
      valueFormat={emReais ? reais.format : String}
      actions={<CmNativeSelect label="Indicador da série" value={metrica}
        onChange={event => setMetrica(event.target.value)} options={[
          { value: 'receita', label: 'Receita' }, { value: 'pedidos', label: 'Pedidos' },
        ]} />}
    />
  )
}

export const linhas = {
  sections: [
    {
      title: 'Pedidos por semana',
      demo: () => <CmLineChart title="Pedidos da semana" data={pedidos} height={160} />,
    },
    {
      title: 'Curva com seleção de indicador',
      description: 'Troque a série pelo seletor do cabeçalho e compare a tendência com uma curva suave.',
      demo: Evolucao,
    },
  ],
}

export const comparativo = {
  sections: [
    {
      title: 'Comparação entre duas séries',
      wide: true,
      demo: () => <CmComparisonLineChart title="Receita e pedidos" height={160} data={semanas}
      leftAxis={{ label: 'Receita (R$)' }} rightAxis={{ label: 'Pedidos' }} />,
    },
    {
      title: 'Receita e pedidos em dois eixos',
      description: 'Leia grandezas diferentes em dois eixos, com moeda, área preenchida e escalas próprias.',
      wide: true,
      demo: () => <CmComparisonLineChart title="Receita e volume de pedidos" height={200}
      data={semanas} curve="smooth" xLabels="responsive" legendPosition="header"
      leftAxis={{ label: 'Receita', valueFormat: reais.format, tickFormat: reais.format, area: true, tone: 'primary' }}
      rightAxis={{ label: 'Pedidos', tone: 'info', domain: [0, 30] }}
      accessibleTableLabel="Receita em reais e número de pedidos por semana" />,
    },
  ],
}

export const anel = {
  sections: [
    {
      title: 'Total de oportunidades no anel',
      demo: () => <CmDonutChart title="Oportunidades" data={etapas} totalLabel="no funil" />,
    },
    {
      title: 'Anel segmentado com legenda em lista',
      description: 'Separe os segmentos e use a legenda em lista para conferir a participação de cada etapa.',
      demo: () => <CmDonutChart title="Carteira por etapa" data={etapas} variant="segmented"
      legendLayout="list" totalLabel="oportunidades" accessibleTableLabel="Distribuição da carteira por etapa comercial" />,
    },
  ],
}

export const quadro = {
  sections: [
    {
      title: 'Moldura de uma meta',
      demo: () => <CmChartFrame title="Meta do trimestre"><CmGauge value={72} label="Atingimento da meta" /></CmChartFrame>,
    },
    {
      title: 'Visualização com legenda e tabela acessível',
      description: 'Envolva sua visualização com título, legenda e uma tabela equivalente para leitores de tela.',
      demo: () => (
        <CmChartFrame title="Reserva da equipe" description="Capacidade semanal em horas"
          legend={[{ label: 'Atendimento', tone: 'primary', value: '30 h' }, { label: 'Plantão', tone: 'info', value: '10 h' }]}
          legendLayout="list" table={{ caption: 'Horas reservadas', columns: [
            { key: 'grupo', header: 'Escala' }, { key: 'horas', header: 'Horas' },
          ], rows: [{ grupo: 'Atendimento', horas: 30 }, { grupo: 'Plantão', horas: 10 }] }}>
          <CmRatioBar aria-label="30 de 40 horas em atendimento" segments={[
            { label: 'Atendimento', value: 30, tone: 'primary' }, { label: 'Plantão', value: 10, tone: 'info' },
          ]} />
        </CmChartFrame>
      ),
    },
  ],
}

function Ocupacao() {
  const [postos, setPostos] = useState(18)
  return <CmStack gap="md">
    <CmGauge value={postos} max={24} arc={220} size={166} thickness={12}
      tone={postos > 20 ? 'warning' : 'success'} label="Postos ocupados"
      valueFormat={({ value, max }) => value + ' / ' + max} />
    <CmSlider label="Postos ocupados" min={0} max={24} step={1} value={postos} onChange={setPostos} />
  </CmStack>
}

export const medidor = {
  sections: [
    { title: 'Atingimento de meta', demo: () => <CmGauge value={74} label="Meta atingida" /> },
    {
      title: 'Ocupação com escala e limite de capacidade',
      description: 'Ajuste os postos ocupados para ver a escala personalizada e a troca de cor perto do limite.',
      demo: Ocupacao,
    },
  ],
}

function Divisao() {
  const [horas, setHoras] = useState([24, 16])
  return <CmStack gap="md">
    <CmRatioBar handleLabel="Horas de atendimento" handleIndex={0} step={1}
      valueText={([atendimento, plantao]) => atendimento + ' horas de atendimento e ' + plantao + ' de plantão'}
      segments={[{ label: 'Atendimento', value: horas[0], min: 4, tone: 'primary' },
        { label: 'Plantão', value: horas[1], min: 4, tone: 'success' }]} onChange={setHoras} />
    <CmSummaryList divided items={[{ label: 'Atendimento', value: horas[0] + ' h' }, { label: 'Plantão', value: horas[1] + ' h' }]} />
  </CmStack>
}

export const proporcao = {
  sections: [
    {
      title: 'Distribuição das horas da equipe',
      demo: () => <CmRatioBar aria-label="Capacidade da equipe: 24 h em atendimento e 16 h em plantão" segments={[
        { label: 'Atendimento', value: 24, tone: 'primary' }, { label: 'Plantão', value: 16, tone: 'success' },
      ]} />,
    },
    {
      title: 'Divisão ajustável entre escalas',
      description: 'Redistribua 40 horas pela alça, com o mouse ou as setas do teclado, preservando o mínimo de cada escala.',
      demo: Divisao,
    },
  ],
}

function SinalDeRede() {
  const [qualidade, setQualidade] = useState(66)
  return <CmStack gap="sm">
    <CmSignalBars value={qualidade} bars={5} size={32} label={'Sinal de rede em ' + qualidade + '%'} />
    <CmSlider label="Qualidade do sinal" value={qualidade} onChange={setQualidade} showValue valueFormat={value => value + '%'} />
  </CmStack>
}

export const sinal = {
  sections: [
    {
      title: 'Intensidade em quatro barras',
      demo: () => <CmStack gap="xs"><CmSignalBars level={3} label="Sinal de rede: três de quatro barras" /><CmText size="sm">Rede do escritório</CmText></CmStack>,
    },
    {
      title: 'Conversão de porcentagem em cinco barras',
      description: 'Converta uma medição de 0 a 100 em cinco barras e acompanhe a intensidade no controle.',
      demo: SinalDeRede,
    },
  ],
}
