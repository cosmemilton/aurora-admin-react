import { CmButton, CmDataTable, type CmDataTableColumn } from '@cosmemilton/ui/client'
import { CmBadge, CmRow, CmSectionHeader, CmStack, CmSummaryList, CmText } from '@cosmemilton/ui/server'
import { formatMoney, formatOrderDate, orderStatuses, orderTotal, type Order } from './data'

export function orderColumns(onSelect?: (order: Order) => void): CmDataTableColumn<Order>[] {
  return [
    {
      key: 'id', header: 'Pedido', hideable: false, sortable: true, sortValue: order => Number(order.id),
      render: order => onSelect ? (
        <CmButton id={`erp-order-${order.id}`} variant="link" tone="primary" size="sm"
          aria-label={`Ver detalhes do pedido #${order.id}`} onClick={() => onSelect(order)}>#{order.id}</CmButton>
      ) : <CmText inline weight="bold">#{order.id}</CmText>,
    },
    { key: 'customer', header: 'Cliente', sortable: true },
    { key: 'date', header: 'Data', sortable: true, render: order => <CmText as="time" dateTime={order.date}>{formatOrderDate(order.date)}</CmText> },
    { key: 'total', header: 'Total', align: 'right', sortable: true, sortValue: orderTotal, render: order => formatMoney(orderTotal(order)) },
    {
      key: 'status', header: 'Situação', sortable: true, sortValue: order => orderStatuses[order.status].label,
      render: order => <CmBadge tone={orderStatuses[order.status].tone}>{orderStatuses[order.status].label}</CmBadge>,
    },
    ...(onSelect ? [{ key: 'payment', header: 'Pagamento', sortable: true, defaultHidden: true }] : []),
  ]
}

type OrderItem = Order['items'][number]
const itemColumns: CmDataTableColumn<OrderItem>[] = [
  { key: 'name', header: 'Produto' },
  { key: 'quantity', header: 'Qtd.', align: 'right' },
  { key: 'unitPrice', header: 'Unitário', align: 'right', render: item => formatMoney(item.unitPrice) },
  { key: 'subtotal', header: 'Subtotal', align: 'right', render: item => formatMoney(item.unitPrice * item.quantity) },
]

type OrderDetailsProps = { order: Order; onEdit: () => void; onClose: () => void }

export function OrderDetails({ order, onEdit, onClose }: OrderDetailsProps) {
  return (
    <CmStack gap="md">
      <CmSectionHeader id={`erp-detail-${order.id}`} tabIndex={-1}
        title={`Pedido #${order.id}`} description={order.customer} />
      <CmSummaryList items={[
        { label: 'Data', value: formatOrderDate(order.date) },
        { label: 'Pagamento', value: order.payment },
        { label: 'Situação', value: orderStatuses[order.status].label },
        { label: 'Total', value: formatMoney(orderTotal(order)), emphasis: true },
      ]} />
      <CmDataTable columns={itemColumns} data={order.items} rowKey={(_item, index) => String(index)}
        scrollAreaLabel={`Itens do pedido #${order.id}`} tableMinWidth={330} density="compact" pagination={false}
        emptyTitle="Pedido sem itens" />
      <CmRow gap="sm" wrap justify="end">
        <CmButton variant="outline" onClick={onClose}>Fechar detalhes</CmButton>
        <CmButton tone="primary" onClick={onEdit}>Alterar status</CmButton>
      </CmRow>
    </CmStack>
  )
}
