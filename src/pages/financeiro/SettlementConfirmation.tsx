import { useCallback, useLayoutEffect, useMemo, useRef } from 'react'
import { CmButton, CmToastNotice, CmToastProvider } from '@cosmemilton/ui/client'
import { CmButtonGroup } from '@cosmemilton/ui/server'
import { financeDate, financeDateLabel, financeMoney, type FinanceEntry } from './data'

type SettlementConfirmationProps = {
  entry: FinanceEntry
  onConfirm: () => void
  onCancel: () => void
}

export function SettlementConfirmation({ entry, onConfirm, onCancel }: SettlementConfirmationProps) {
  const callbacks = useRef({ onConfirm, onCancel })
  const mounted = useRef(false)
  const actionGroup = useRef<HTMLDivElement | null>(null)
  const title = entry.kind === 'entrada' ? 'Registrar recebimento?' : 'Registrar pagamento?'
  const message = `${financeMoney(entry.cents)} · ${entry.contact} · ${financeDateLabel(financeDate())}`

  useLayoutEffect(() => {
    callbacks.current = { onConfirm, onCancel }
  }, [onConfirm, onCancel])

  useLayoutEffect(() => {
    mounted.current = true
    function cancelOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        event.preventDefault()
        callbacks.current.onCancel()
      }
    }
    document.addEventListener('keydown', cancelOnEscape)
    return () => {
      mounted.current = false
      document.removeEventListener('keydown', cancelOnEscape)
    }
  }, [])

  const observeAction = useCallback((node: HTMLDivElement | null) => {
    actionGroup.current = node
    if (node) {
      node.focus({ preventScroll: true })
      return
    }
    // O toast remove sua ação ao fechar ou expirar. O mesmo registro pode ser aberto de novo.
    queueMicrotask(() => {
      if (mounted.current && !actionGroup.current) callbacks.current.onCancel()
    })
  }, [])

  const action = useMemo(() => (
    <CmButtonGroup aria-label={`${title} ${message}`} tabIndex={-1} ref={observeAction}>
      <CmButton size="sm" tone="primary" aria-label="Confirmar liquidação" onClick={() => callbacks.current.onConfirm()}>
        Confirmar
      </CmButton>
    </CmButtonGroup>
  ), [message, observeAction, title])

  return (
    <CmToastProvider position="top-right">
      <CmToastNotice title={title} description={message} duration={60_000} action={action} />
    </CmToastProvider>
  )
}
