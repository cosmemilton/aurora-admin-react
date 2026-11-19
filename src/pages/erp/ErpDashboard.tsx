import { ArrowRight, Boxes, CircleDollarSign, ClipboardList, PackageCheck, PackageMinus } from '@cosmemilton/ui/icons'
import { CmDataTable, CmProgress, type CmDataTableColumn } from '@cosmemilton/ui/client'
import { CmPageHeader, CmMetricGrid, CmListPanel, CmBadge, CmCard, CmGridContainer, CmMetricCard, CmPage, CmSectionHeader, CmStack } from '@cosmemilton/ui/server'
import { AppLink } from '../../components/AppLink'
import {
  formatMoney,
  orderTotal,
  statusOptions,
  stockStatus,
  useErpInventory,
  useErpOrders,
  type Product,
} from './data'
import { orderColumns } from './OrderTable'

const recentOrderColumns = orderColumns()
const replenishmentColumns: CmDataTableColumn<Product>[] = [
  { key: 'name', header: 'Produto', sortable: true },
  {
    key: 'quantity', header: 'Saldo', align: 'right', sortable: true,
    render: product => <CmBadge tone={stockStatus(product).tone}>{product.quantity}</CmBadge>,
  },
  { key: 'minimum', header: 'Mínimo', align: 'right', sortable: true },
]

export function ErpDashboard() {
  const [orders] = useErpOrders()
  const [products] = useErpInventory()
  const achievedSales = orders.filter((order) => order.status !== 'pending' && order.status !== 'canceled')
  const salesTotal = achievedSales.reduce((total, order) => total + orderTotal(order), 0)
  const pendingOrders = orders.filter((order) => order.status === 'pending')
  const lowStock = products.filter((product) => product.quantity <= product.minimum)
  const recentOrders = [...orders].sort((left, right) => Number(right.id) - Number(left.id)).slice(0, 5)

  return (
    <CmPage as="section" fullWidth padding="none" gap="lg">
      <CmPageHeader layout="wrap"
        title="Painel do ERP"
        description="Acompanhe vendas, pedidos e os produtos que precisam de reposição."
        actions={
          <AppLink href="/app/erp/pedidos" variant="button">
            <ClipboardList size={16} aria-hidden="true" /> Gerenciar pedidos
          </AppLink>
        }
      />

      <CmMetricGrid label="Indicadores do ERP">
        <CmMetricCard
          title="Receita confirmada"
          value={formatMoney(salesTotal)}
          variant="gradient"
          tone="primary"
          description="Pedidos aprovados, enviados e entregues"
          icon={<CircleDollarSign size={18} aria-hidden="true" />}
        />
        <CmMetricCard
          title="Pedidos pendentes"
          value={pendingOrders.length}
          variant="soft"
          tone="warning"
          description="Aguardando aprovação"
          icon={<ClipboardList size={18} aria-hidden="true" />}
        />
        <CmMetricCard
          title="Produtos cadastrados"
          value={products.length}
          variant="soft"
          tone="info"
          description="SKUs acompanhados"
          icon={<Boxes size={18} aria-hidden="true" />}
        />
        <CmMetricCard
          title="Itens a repor"
          value={lowStock.length}
          variant="soft"
          tone="danger"
          description="Com saldo no mínimo ou abaixo"
          icon={<PackageMinus size={18} aria-hidden="true" />}
        />
      </CmMetricGrid>

      <CmGridContainer autoFit minColumnWidth="26rem">
        <CmCard
          bodyPadding="md"
          header={
            <CmSectionHeader title="Pedidos por status" description={`${orders.length} pedidos de venda`} />
          }
        >
          <CmStack gap="md">
            {statusOptions.map(({ value, label }) => (
              <CmProgress
                key={value}
                label={label}
                value={orders.filter((order) => order.status === value).length}
                max={Math.max(orders.length, 1)}
                showValue
                valueFormat={({ value }) => value}
              />
            ))}
          </CmStack>
        </CmCard>
        <CmListPanel
          title="Atenção ao estoque"
          description="Produtos no limite de reposição"
          actions={
            <AppLink href="/app/erp/estoque" variant="quiet">
              Ver estoque <ArrowRight size={15} aria-hidden="true" />
            </AppLink>
          }
        >
          <CmDataTable columns={replenishmentColumns} data={lowStock} rowKey="sku"
            scrollAreaLabel="Produtos que precisam de reposição" pagination={false} density="compact" tableMinWidth={300}
            emptyTitle="Estoque em dia" emptyDescription="Todos os produtos estão acima do saldo mínimo."
            emptyIcon={<PackageCheck aria-hidden="true" />} />
        </CmListPanel>
      </CmGridContainer>

      <CmListPanel
        title="Pedidos recentes"
        actions={
          <AppLink href="/app/erp/pedidos" variant="quiet">
            Ver pedidos <ArrowRight size={15} aria-hidden="true" />
          </AppLink>
        }
      >
        <CmDataTable columns={recentOrderColumns} data={recentOrders} rowKey="id" pagination={false}
          scrollAreaLabel="Pedidos recentes do ERP" tableMinWidth={500}
          emptyTitle="Nenhum pedido registrado" emptyIcon={<ClipboardList aria-hidden="true" />} />
      </CmListPanel>
    </CmPage>
  )
}
