import { useId, useRef, useState, type FormEvent } from 'react'
import { CmDialog, CmFormActions, useCmToast } from '@cosmemilton/ui/client'
import { CmForm, CmNativeInput, CmNativeSelect } from '@cosmemilton/ui/server'
import { entryKindLabels, financeDate, type FinanceEntry } from './data'

type TransactionFormProps = {
  open: boolean
  onClose: () => void
  onSave: (entry: FinanceEntry) => void
}

export function TransactionForm({ open, onClose, onSave }: TransactionFormProps) {
  const formId = useId()
  const descriptionInput = useRef<HTMLInputElement>(null)
  const [invalidField, setInvalidField] = useState('')
  const { toast } = useCmToast()

  function close() {
    setInvalidField('')
    onClose()
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    const description = String(values.get('description') ?? '').trim()
    const contact = String(values.get('contact') ?? '').trim()
    const category = String(values.get('category') ?? '').trim()
    const amount = String(values.get('amount') ?? '').trim().replace(',', '.')
    const cents = Math.round(Number(amount) * 100)
    const dueDateInput = form.elements.namedItem('dueDate') as HTMLInputElement

    function requestCorrection(field: string, message: string) {
      setInvalidField(field)
      const input = form.elements.namedItem(field)
      if (input instanceof HTMLInputElement) input.focus()
      toast(message, { tone: 'danger' })
    }

    if (!description) return requestCorrection('description', 'Informe a descrição do lançamento.')
    if (!contact) return requestCorrection('contact', 'Informe o cliente ou fornecedor.')
    if (!category) return requestCorrection('category', 'Informe a categoria do lançamento.')
    if (!/^\d+(?:\.\d{1,2})?$/.test(amount) || cents <= 0 || cents > 99_999_999_999) {
      return requestCorrection('amount', 'Informe um valor entre R$ 0,01 e R$ 999.999.999,99, com até duas casas decimais.')
    }
    if (!dueDateInput.validity.valid) {
      return requestCorrection('dueDate', 'Informe uma data de vencimento válida.')
    }

    setInvalidField('')
    onSave({
      id: crypto.randomUUID?.() ?? crypto.getRandomValues(new Uint32Array(4)).join('-'),
      kind: values.get('kind') === 'saida' ? 'saida' : 'entrada',
      description, contact, category, cents, dueDate: dueDateInput.value,
    })
  }

  return (
    <CmDialog
      open={open}
      onClose={close}
      title="Novo lançamento"
      description="Todos os campos são obrigatórios. O lançamento começa em aberto."
      size="lg"
      initialFocusRef={descriptionInput}
      footer={
        <CmFormActions formId={formId} onCancel={close} submitLabel="Salvar" submitAriaLabel="Salvar lançamento" />
      }
    >
      <CmForm
        surface="plain"
        id={formId}
        layout="grid"
        columns={{ base: 1, sm: 2 }}
        gap="md"
        noValidate
        onSubmit={save}
        onInput={event => {
          if (event.target instanceof HTMLInputElement && event.target.name === invalidField) setInvalidField('')
        }}
      >
        <CmNativeInput label="Descrição" id={`${formId}-description`} ref={descriptionInput} name="description" maxLength={95}
          required aria-invalid={invalidField === 'description'} />
        <CmNativeSelect label="Tipo de lançamento" id={`${formId}-kind`} name="kind" defaultValue="entrada" required
          options={Object.entries(entryKindLabels).map(([value, label]) => ({ value, label }))} />
        <CmNativeInput label="Cliente ou fornecedor" id={`${formId}-contact`} name="contact" maxLength={70} required aria-invalid={invalidField === 'contact'} />
        <CmNativeInput label="Categoria" id={`${formId}-category`} name="category" maxLength={45} required aria-invalid={invalidField === 'category'} />
        <CmNativeInput label="Valor em reais" id={`${formId}-amount`} name="amount" inputMode="decimal" placeholder="0,00" required aria-invalid={invalidField === 'amount'} />
        <CmNativeInput label="Data de vencimento" id={`${formId}-dueDate`} name="dueDate" type="date" max="9999-12-31" defaultValue={financeDate()}
          required aria-invalid={invalidField === 'dueDate'} />
      </CmForm>
    </CmDialog>
  )
}
