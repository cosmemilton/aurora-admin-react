import { useState } from 'react'
import { CmButton, CmGallery, CmLightbox, CmQrCode, type CmGalleryItem } from '@cosmemilton/ui/client'
import { CmNativeInput, CmRow, CmStack, CmText } from '@cosmemilton/ui/server'

const paineis: CmGalleryItem[] = [
  { id: 'geral', src: new URL('./imagens/visao-geral.jpg', import.meta.url).href,
    alt: 'Visão geral do Aurora com o cartão de metas e os indicadores da operação', caption: 'Visão geral da operação' },
  { id: 'financeiro', src: new URL('./imagens/financeiro.jpg', import.meta.url).href,
    alt: 'Painel financeiro com recebimentos, pagamentos e fluxo de caixa', caption: 'Resumo financeiro' },
  { id: 'servicos', src: new URL('./imagens/servicos.jpg', import.meta.url).href,
    alt: 'Indicadores de serviços e agenda das próximas visitas', caption: 'Operação de serviços' },
]

export const galeria = {
  sections: [
    {
      title: 'Grade de capturas',
      wide: true,
      demo: () => <CmGallery items={paineis.slice(0, 2)} columns={2} ratio={16 / 10} enableLightbox={false} />,
    },
    {
      title: 'Galeria responsiva com ampliação',
      description: 'Abra uma captura do Aurora, amplie a imagem e percorra os outros painéis pelas miniaturas.',
      wide: true,
      demo: () => <CmGallery items={paineis} columns={{ base: 1, sm: 2, lg: 3 }} ratio={16 / 10}
      gap="sm" enableLightbox loop showThumbnails showCounter />,
    },
  ],
}

function ImagemAmpliada() {
  const [aberta, setAberta] = useState(false)
  return <CmStack gap="sm" align="start">
    <CmButton variant="outline" onClick={() => setAberta(true)}>Ampliar visão geral</CmButton>
    <CmLightbox items={paineis.slice(0, 1)} open={aberta} onClose={() => setAberta(false)} />
  </CmStack>
}

function InspetorDePaineis() {
  const [aberta, setAberta] = useState(false)
  const [indice, setIndice] = useState(0)
  return <CmStack gap="md">
    <CmRow wrap gap="sm">
      {paineis.map((painel, posicao) => <CmButton key={painel.id} variant="outline"
        onClick={() => { setIndice(posicao); setAberta(true) }}>{painel.caption}</CmButton>)}
    </CmRow>
    <CmText size="sm" tone="muted">Painel selecionado: {paineis[indice].caption}</CmText>
    <CmLightbox items={paineis} open={aberta} index={indice} onIndexChange={setIndice} onClose={() => setAberta(false)}
      loop showThumbnails showCounter closeLabel="Fechar ampliação" previousLabel="Painel anterior" nextLabel="Próximo painel" />
  </CmStack>
}

export const lightbox = {
  sections: [
    { title: 'Ampliação de uma captura', demo: ImagemAmpliada },
    {
      title: 'Inspeção do painel selecionado',
      description: 'Abra diretamente no painel escolhido e sincronize a seleção com a navegação no visualizador.',
      demo: InspetorDePaineis,
    },
  ],
}

function Etiqueta() {
  const [codigo, setCodigo] = useState('PAT-00245')
  const etiqueta = codigo.trim()
  return <CmStack gap="md">
    <CmNativeInput label="Código do patrimônio" maxLength={40} value={codigo} onChange={event => setCodigo(event.target.value)} />
    {etiqueta ? <CmQrCode value={etiqueta} title={'Etiqueta de ' + etiqueta} size={164} level="H" />
      : <CmText size="sm" tone="muted">Informe o patrimônio para gerar a etiqueta.</CmText>}
  </CmStack>
}

export const qrCode = {
  sections: [
    {
      title: 'Etiqueta de patrimônio',
      demo: () => <CmQrCode value="PAT-00245" title="Código do patrimônio PAT-00245" size={120} />,
    },
    {
      title: 'Código editável e correção de erros',
      description: 'Edite o patrimônio e leia a etiqueta gerada localmente com o nível alto de correção de erros.',
      demo: Etiqueta,
    },
  ],
}
