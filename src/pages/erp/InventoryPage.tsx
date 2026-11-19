import { useId, useRef, useState, type FormEvent } from 'react'
import { PackageSearch } from '@cosmemilton/ui/icons'
import { CmButton, CmDataTable, CmDialog, CmFormActions, CmRadioGroup, useCmToast, type CmDataTableColumn } from '@cosmemilton/ui/client'
import { CmBadge, CmForm, CmListPanel, CmNativeInput, CmPage, CmPageHeader, CmStack, CmSummaryList, CmText } from '@cosmemilton/ui/server'
import { normalizeSearch } from '../../utils/normalizeSearch'
import { stockStatus, useErpInventory, type Product } from './data'

const adjustmentOptions = [
  { value: 'in', label: 'Entrada' },
  { value: 'out', label: 'Saída' },
]

export function InventoryPage() {
  const [products, setProducts] = useErpInventory()
  const [search, setSearch] = useState('')
  const [selectedSku, setSelectedSku] = useState<string | null>(null)
  const [direction, setDirection] = useState('in')
  const [quantity, setQuantity] = useState('')
  const [invalidQuantity, setInvalidQuantity] = useState(false)
  const quantityInput = useRef<HTMLInputElement>(null)
  const searchInput = useRef<HTMLInputElement>(null)
  const { toast } = useCmToast()
  const formId = useId()
  const selected = products.find((product) => product.sku === selectedSku)
  const query = normalizeSearch(search)
  const visibleProducts = products.filter((product) =>
    normalizeSearch(`${product.name} ${product.sku} ${product.category}`).includes(query),
  )

  function openAdjustment(product: Product) {
    setSelectedSku(product.sku)
    setDirection('in')
    setQuantity('')
    setInvalidQuantity(false)
  }

  function updateStock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selected) return

    function rejectQuantity(message: string) {
      setInvalidQuantity(true)
      quantityInput.current?.focus()
      toast(message, { tone: 'danger' })
    }

    const amount = Number(quantity)
    if (!/^\d+$/.test(quantity) || !Number.isSafeInteger(amount) || amount < 1) {
      return rejectQuantity('Informe uma quantidade inteira maior que zero.')
    }

    const adjusted = selected.quantity + (direction === 'out' ? -amount : amount)
    if (adjusted < 0) {
      return rejectQuantity(`A saída não pode superar o saldo de ${selected.quantity} unidades.`)
    }
    if (!Number.isSafeInteger(adjusted)) {
      return rejectQuantity('A quantidade excede o limite do saldo de estoque.')
    }

    setProducts((current) =>
      current.map((product) => (product.sku === selected.sku ? { ...product, quantity: adjusted } : product)),
    )
    toast(
      `Estoque de ${selected.name} atualizado para ${adjusted} ${adjusted === 1 ? 'unidade' : 'unidades'}.`,
      { tone: 'success' },
    )
    setSelectedSku(null)
  }

  const columns: CmDataTableColumn<Product>[] = [
    { key: 'sku', header: 'SKU', sortable: true, hideable: false, render: product => <CmText inline weight="bold">{product.sku}</CmText> },
    { key: 'name', header: 'Produto', sortable: true },
    { key: 'category', header: 'Categoria', sortable: true },
    { key: 'quantity', header: 'Saldo', sortable: true, align: 'right' },
    { key: 'minimum', header: 'Mínimo', sortable: true, align: 'right' },
    {
      key: 'status', header: 'Situação', sortable: true, sortValue: product => stockStatus(product).label, render: product => {
        const status = stockStatus(product)
        return <CmBadge tone={status.tone} variant="soft">{status.label}</CmBadge>
      },
    },
    {
      key: 'actions', header: 'Ações', align: 'right', hideable: false, render: product => (
        <CmButton variant="outline" presentation="tableAction" aria-label={`Ajustar estoque de ${product.name}`}
          onClick={() => openAdjustment(product)}>
          Ajustar
        </CmButton>
      ),
    },
  ]

  return (
    <CmPage as="section" fullWidth padding="none" gap="lg">
      <CmPageHeader layout="wrap"
        title="Estoque"
        description="Consulte os saldos por produto e registre entradas e saídas."
      />
      <CmListPanel
        title="Posição de estoque"
        description={<CmText inline aria-live="polite" tone="muted">
          {visibleProducts.length} {visibleProducts.length === 1 ? 'produto encontrado' : 'produtos encontrados'}
        </CmText>}
        filterLabel="Filtros de estoque"
        filters={
          <CmNativeInput label="Buscar no estoque" id="erp-stock-search" ref={searchInput} type="search" placeholder="Produto, SKU ou categoria"
            value={search} onChange={event => setSearch(event.target.value)} />
        }
      >
        <CmDataTable columns={columns} data={visibleProducts} rowKey="sku" tableKey="aurora.erp.estoque" pagination={false}
          scrollAreaLabel="Posição de estoque" tableMinWidth={675} emptyTitle="Nenhum produto encontrado"
          emptyDescription="Busque outro produto, SKU ou categoria." emptyIcon={<PackageSearch aria-hidden="true" />}
          emptyActionLabel="Limpar busca" onEmptyAction={() => {
            setSearch('')
            searchInput.current?.focus()
          }} />
      </CmListPanel>

      <CmDialog
        open={Boolean(selected)}
        onClose={() => setSelectedSku(null)}
        title="Ajustar estoque"
        description={selected?.name}
        size="sm"
        footer={selected && (
          <CmFormActions formId={formId} onCancel={() => setSelectedSku(null)} submitLabel="Salvar ajuste" />
        )}
      >
        {selected && (
          <CmForm id={formId} onSubmit={updateStock} surface="plain" gap="md" noValidate>
            <CmSummaryList
              columns={2}
              items={[
                { label: 'SKU', value: selected.sku },
                { label: 'Saldo atual', value: selected.quantity, emphasis: true },
              ]}
            />
            <CmStack role="group" gap="sm" aria-labelledby={`${formId}-direction-label`}>
              <CmText id={`${formId}-direction-label`} weight="semibold" spacing="compact">
                Tipo de movimento
              </CmText>
              <CmRadioGroup
                name={`${formId}-direction`}
                value={direction}
                options={adjustmentOptions}
                onChange={(value) => {
                  setDirection(value)
                  setInvalidQuantity(false)
                }}
              />
            </CmStack>
            <CmNativeInput label="Quantidade" id={`${formId}-quantity`} ref={quantityInput} type="number" min={1} step={1} required
              aria-invalid={invalidQuantity} value={quantity} onChange={event => {
                setQuantity(event.target.value)
                setInvalidQuantity(false)
              }} />
          </CmForm>
        )}
      </CmDialog>
    </CmPage>
  )
}
