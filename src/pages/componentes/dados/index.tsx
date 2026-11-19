import { lazy } from 'react'
import { withSource } from '../source'
import { calendario, agenda } from './agenda'
import { avatar, selo, cartao, codigo, icone, iconeDeStatus, item, tecla, indicador, resumo, texto, historico } from './apresentacao'
import { barras, linhas, comparativo, anel, quadro, medidor, proporcao, sinal } from './graficos'
import { galeria, lightbox, qrCode } from './midia'
import { tabela, acoesTabela, arvore } from './registros'

export const examples = {
  ...withSource('dados/agenda.tsx', {
    CmCalendar: calendario,
    CmScheduler: agenda,
  }),
  ...withSource('dados/apresentacao.tsx', {
    CmAvatar: avatar,
    CmBadge: selo,
    CmCard: cartao,
    CmCodeBlock: codigo,
    CmIcon: icone,
    CmIconBadge: iconeDeStatus,
    CmItem: item,
    CmKbd: tecla,
    CmMetricCard: indicador,
    CmSummaryList: resumo,
    CmText: texto,
    CmTimeline: historico,
  }),
  ...withSource('dados/graficos.tsx', {
    CmBarChart: barras,
    CmLineChart: linhas,
    CmComparisonLineChart: comparativo,
    CmDonutChart: anel,
    CmChartFrame: quadro,
    CmGauge: medidor,
    CmRatioBar: proporcao,
    CmSignalBars: sinal,
  }),
  ...withSource('dados/midia.tsx', {
    CmGallery: galeria,
    CmLightbox: lightbox,
    CmQrCode: qrCode,
  }),
  ...withSource('dados/registros.tsx', {
    CmDataTable: tabela,
    CmDataTableActions: acoesTabela,
    CmTreeView: arvore,
  }),
  ...withSource('dados/mapa.tsx', {
    CmMap: {
      sections: [
        {
          title: 'Unidades no mapa local',
          wide: true,
          demo: lazy(() => import('./mapa').then(module => ({ default: module.MapaSimples }))),
        },
        {
          title: 'Seleção de ponto e camada de ruas',
          description: 'Selecione unidades, marque um ponto de visita e carregue o mapa de ruas quando precisar.',
          wide: true,
          demo: lazy(() => import('./mapa').then(module => ({ default: module.MapaInterativo }))),
        },
      ],
    },
  }),
}
