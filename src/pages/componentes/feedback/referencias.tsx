import { useState } from 'react'
import { CmButton, useCmToast } from '@cosmemilton/ui/client'
import { CmRow, CmText } from '@cosmemilton/ui/server'
import { withSource } from '../source'

function OfflineNotice() {
  const { toast } = useCmToast()
  return <CmButton variant="outline" onClick={() => toast('A sincronização está pausada.', { title: 'Modo offline', tone: 'info' })}>Simular perda de conexão</CmButton>
}

function ImportError() {
  const { toast } = useCmToast()
  return <CmButton variant="outline" onClick={() => toast('A primeira linha do CSV precisa conter o cabeçalho.', { title: 'Arquivo inválido', tone: 'danger' })}>Testar aviso de importação</CmButton>
}

function SavePreference() {
  const { toast } = useCmToast()
  const [pinned, setPinned] = useState(false)
  return <CmButton variant="outline" aria-pressed={pinned} onClick={() => {
    setPinned(!pinned)
    toast(pinned ? 'Atalho removido dos favoritos.' : 'Atalho adicionado aos favoritos.', { tone: 'success' })
  }}>{pinned ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}</CmButton>
}

function ArchiveOrder() {
  const { toast } = useCmToast()
  const [archived, setArchived] = useState(false)
  return <CmRow gap="sm" align="center" wrap>
    <CmText>Pedido 1048 · {archived ? 'Arquivado' : 'Ativo'}</CmText>
    <CmButton variant="outline" disabled={archived} onClick={() => {
      setArchived(true)
      toast('Pedido 1048 arquivado.', { tone: 'success', duration: 8000, action:
        <CmButton size="sm" variant="outline" onClick={() => setArchived(false)}>Desfazer</CmButton> })
    }}>Arquivar pedido</CmButton>
  </CmRow>
}

// O Aurora apresenta mensagens operacionais em toast; a API original está no cabeçalho de cada página.
export const references = withSource('feedback/referencias.tsx', {
  CmAlert: {
    sections: [
      { title: 'Aviso de conexão', description: 'O toast informa a pausa da sincronização e mantém o formulário no lugar.', demo: OfflineNotice },
      { title: 'Erro de importação', description: 'A mensagem indica como corrigir o arquivo.', demo: ImportError },
    ],
  },
  CmAlertDialog: {
    sections: [
      { title: 'Confirmar uma alteração', description: 'O botão muda o favorito e o toast confirma o resultado.', demo: SavePreference },
      { title: 'Desfazer um arquivamento', description: 'A ação no toast permite recuperar o pedido enquanto a mensagem estiver visível.', demo: ArchiveOrder },
    ],
  },
})
