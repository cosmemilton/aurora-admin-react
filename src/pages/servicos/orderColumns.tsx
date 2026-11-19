import type { CmDataTableColumn } from '@cosmemilton/ui/client'
import { CmBadge } from '@cosmemilton/ui/server'
import { statusTones, type ServiceOrder } from './data'

export const orderDetailsColumns: CmDataTableColumn<ServiceOrder>[] = [
  { key: 'service', header: 'Serviço', sortable: true, hideable: false },
  { key: 'client', header: 'Cliente', sortable: true },
  { key: 'technician', header: 'Técnico', sortable: true, render: order => order.technician || 'A definir' },
]

export const orderStatusColumn: CmDataTableColumn<ServiceOrder> = {
  key: 'status',
  header: 'Situação',
  sortable: true,
  render: order => <CmBadge tone={statusTones[order.status]}>{order.status}</CmBadge>,
}
