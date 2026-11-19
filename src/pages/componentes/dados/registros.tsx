import { useState } from 'react'
import { CmButton, CmDataTable, CmDataTableActions, CmTreeView, type CmDataTableColumn, type CmTreeNode } from '@cosmemilton/ui/client'
import { CmBadge, CmStack, CmSummaryList } from '@cosmemilton/ui/server'

const remessas = [
  { codigo: 'RM-021', destino: 'Benfica', volumes: 7, motorista: 'Rita Melo' },
  { codigo: 'RM-022', destino: 'Centro', volumes: 15, motorista: 'Ivo Lima' },
  { codigo: 'RM-023', destino: 'Aldeota', volumes: 9, motorista: 'Lia Costa' },
  { codigo: 'RM-024', destino: 'Meireles', volumes: 4, motorista: 'Ivo Lima' },
  { codigo: 'RM-025', destino: 'Parangaba', volumes: 12, motorista: 'Rita Melo' },
  { codigo: 'RM-026', destino: 'Fátima', volumes: 5, motorista: 'Lia Costa' },
]
type Remessa = typeof remessas[number]
const colunas: CmDataTableColumn<Remessa>[] = [
  { key: 'codigo', header: 'Remessa', sortable: true, hideable: false },
  { key: 'destino', header: 'Destino', sortable: true },
  { key: 'volumes', header: 'Volumes', align: 'right', sortable: true },
  { key: 'motorista', header: 'Motorista', defaultHidden: true },
]

function RemessasComDetalhes() {
  const [selecionada, setSelecionada] = useState<string>()
  return <CmDataTable columns={colunas} rowKey="codigo" data={remessas} title="Remessas do dia"
    tableKey="aurora.exemplos.remessas.v1" tableMinWidth={300} defaultSortKey="volumes" defaultSortDirection="desc"
    defaultRowsPerPage={3} rowsPerPageOptions={[3, 6]} density="compact"
    selectedRowKey={selecionada} onRowClick={row => setSelecionada(row.codigo)} detailPanelEnabled
    detailEmptyMessage="Selecione uma remessa para consultar o responsável."
    renderSelectedRowDetail={row => <CmStack gap="sm" align="start">
      <CmSummaryList items={[{ label: 'Remessa', value: row.codigo }, { label: 'Motorista', value: row.motorista }, { label: 'Volumes', value: row.volumes }]} />
      <CmButton variant="outline" onClick={() => setSelecionada(undefined)}>Fechar detalhes</CmButton>
    </CmStack>} />
}

export const tabela = {
  sections: [
    {
      title: 'Lista de remessas',
      wide: true,
      demo: () => <CmDataTable data={remessas.slice(0, 3)} columns={colunas.slice(0, 2)} rowKey="codigo" pagination={false}
      tableMinWidth={200} scrollAreaLabel="Remessas e seus destinos" />,
    },
    {
      title: 'Ordenação, colunas e detalhes do registro',
      description: 'Ordene pelos cabeçalhos, escolha as colunas visíveis e selecione uma linha para abrir o painel de detalhes.',
      wide: true,
      demo: RemessasComDetalhes,
    },
  ],
}

function AcaoSimples() {
  const [separado, setSeparado] = useState(false)
  return <CmStack gap="sm">
    <CmBadge tone={separado ? 'success' : 'info'}>{separado ? 'Separado' : 'A separar'}</CmBadge>
    <CmDataTableActions><CmButton variant="outline" onClick={() => setSeparado(!separado)}>{separado ? 'Retornar à fila' : 'Separar remessa'}</CmButton></CmDataTableActions>
  </CmStack>
}

function AcoesDeRemessa() {
  const [conferidas, setConferidas] = useState<string[]>([])
  const colunasDeAcao: CmDataTableColumn<Remessa>[] = [colunas[0], {
    key: 'situacao', header: 'Situação',
    render: row => conferidas.includes(row.codigo) ? <CmBadge tone="success">Conferida</CmBadge> : <CmBadge tone="info">Pendente</CmBadge>,
  }, {
    key: 'acoes', header: 'Ações', align: 'right',
    render: row => {
      const conferida = conferidas.includes(row.codigo)
      return <CmDataTableActions><CmButton variant="outline" size="sm" aria-label={(conferida ? 'Reabrir ' : 'Conferir ') + row.codigo}
        onClick={() => setConferidas(atuais => conferida ? atuais.filter(codigo => codigo !== row.codigo) : [...atuais, row.codigo])}>
        {conferida ? 'Reabrir' : 'Conferir'}
      </CmButton></CmDataTableActions>
    },
  }]
  return <CmDataTable rowKey="codigo" columns={colunasDeAcao} data={remessas.slice(0, 3)} pagination={false}
    density="compact" tableMinWidth={330} scrollAreaLabel="Conferência de remessas" />
}

export const acoesTabela = {
  sections: [
    {
      title: 'Ação de separar remessa',
      wide: true,
      demo: AcaoSimples,
    },
    {
      title: 'Conferência por linha da tabela',
      description: 'Alinhe o controle de conferência na última coluna e atualize apenas a remessa acionada.',
      wide: true,
      demo: AcoesDeRemessa,
    },
  ],
}

const unidades: CmTreeNode[] = [
  { id: 'fortaleza', name: 'Fortaleza', children: [
    { id: 'benfica', name: 'Benfica', children: [{ id: 'recepcao', name: 'Recepção' }, { id: 'arquivo', name: 'Arquivo' }] },
    { id: 'centro', name: 'Centro', children: [{ id: 'almoxarifado', name: 'Almoxarifado' }] },
  ] },
  { id: 'caucaia', name: 'Caucaia', children: [{ id: 'expedicao', name: 'Expedição' }] },
]

function ArvoreInterativa() {
  const [arvore, setArvore] = useState(unidades)
  return <CmTreeView data={arvore} searchable draggable onReorder={setArvore} showBreadcrumb expandedByDefault
    headerText={{ search: 'Pesquisar unidade ou setor' }} />
}

export const arvore = {
  sections: [
    {
      title: 'Árvore de uma unidade',
      demo: () => <CmTreeView data={unidades.slice(0, 1)} draggable={false} searchable={false} showHeader={false} showFooter={false} />,
    },
    {
      title: 'Busca e reorganização de setores',
      description: 'Pesquise um setor pelo nome ou arraste nós para reorganizar as unidades da demonstração.',
      demo: ArvoreInterativa,
    },
  ],
}
