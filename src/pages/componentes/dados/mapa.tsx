import { useState } from 'react'
import { CmMap, type CmMapMarker, type CmMapPosition } from '@cosmemilton/ui/map'
import { CmNativeSelect, CmStack, CmText } from '@cosmemilton/ui/server'
import '@cosmemilton/ui/map.css'

const malha = new URL('./imagens/malha.png', import.meta.url).href
const unidades: CmMapMarker[] = [
  { id: 'centro', label: 'Unidade Centro', position: { lat: -3.7295, lng: -38.5269 }, tone: 'primary',
    popup: 'Unidade Centro · Atendimento e retirada' },
  { id: 'benfica', label: 'Unidade Benfica', position: { lat: -3.7451, lng: -38.5360 }, tone: 'success',
    popup: 'Unidade Benfica · Centro de distribuição' },
]
const centro = { lat: -3.738, lng: -38.532 }

export function MapaSimples() {
  return <CmMap aria-label="Mapa esquemático das unidades do Aurora" center={centro} markers={unidades}
    zoom={13} height={230} tileUrl={malha} tileAttribution="Base esquemática local" scrollWheelZoom={false} />
}

export function MapaInterativo() {
  const [camada, setCamada] = useState('local')
  const [ponto, setPonto] = useState<CmMapPosition | null>(null)
  const [unidade, setUnidade] = useState('')
  return <CmStack gap="sm">
    <CmNativeSelect label="Fundo do mapa" value={camada} onChange={event => setCamada(event.target.value)}
      options={[{ value: 'local', label: 'Malha esquemática (offline)' }, { value: 'ruas', label: 'Ruas de Fortaleza (OpenStreetMap)' }]} />
    <CmMap key={camada} aria-label="Seleção de ponto de visita" markers={unidades} fitMarkers
      height={260} value={ponto} scrollWheelZoom={false}
      tileUrl={camada === 'local' ? malha : undefined}
      tileAttribution={camada === 'local' ? 'Base esquemática local' : undefined}
      onPick={posicao => { setPonto(posicao); setUnidade('') }}
      onMarkerClick={marcador => { setPonto(marcador.position); setUnidade(marcador.label ?? '') }} />
    <CmText size="sm" aria-live="polite">{ponto
      ? (unidade || 'Ponto de visita') + ' · ' + ponto.lat.toFixed(5) + ', ' + ponto.lng.toFixed(5)
      : 'Selecione uma unidade no mapa ou clique para posicionar uma visita.'}</CmText>
  </CmStack>
}
