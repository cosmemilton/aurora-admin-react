import { useMemo, useState } from 'react'
import {
  buildReportDataset, datasetToCsv, datasetToJson, resolveReport, type ReportDatasetRow, type ReportDefinition,
} from '@cosmemilton/report'
import { CmButton, CmDataTable, CmDropdownMenu, useCmToast, type CmDataTableColumn } from '@cosmemilton/ui/client'
import { CmButtonGroup, CmCard, CmCol, CmPage, CmPageHeader, CmRow, CmStack, CmText } from '@cosmemilton/ui/server'
import { ChevronDown, Download, FileSearch } from '@cosmemilton/ui/icons'
import { StatusFilter } from '../../components/StatusFilter'
import { downloadFile } from '../../utils/downloadFile'

const pdfConfig = { companyName: 'Aurora Ops', orientation: 'landscape' } as const

type ReportPageProps<T> = {
  definition: ReportDefinition<T>
  rows: T[]
  statusOptions: string[]
  statusOf: (row: T) => string
  rowKey: (row: T) => string | number
}

export function ReportPage<T>({ definition, rows, statusOptions, statusOf, rowKey }: ReportPageProps<T>) {
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(12)
  const [exporting, setExporting] = useState(false)
  const { toast } = useCmToast()
  const filtered = useMemo(
    () => status ? rows.filter(row => statusOf(row) === status) : rows,
    [rows, status, statusOf],
  )
  const dataset = useMemo(
    () => buildReportDataset(resolveReport({ definition }), filtered),
    [definition, filtered],
  )
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const offset = (currentPage - 1) * pageSize
  const columns = useMemo<CmDataTableColumn<ReportDatasetRow>[]>(() => {
    const totals = dataset.rows.length > 0 ? dataset.total : undefined
    return dataset.columns.map((column, index) => ({
      key: column.key,
      header: column.header,
      align: column.align,
      render: row => row.cells[index].formatted || '—',
      footer: totals && (index === 0 ? 'Total do relatório' : totals[index]?.formatted),
    }))
  }, [dataset])
  const disabled = exporting || filtered.length === 0

  async function exportFile(format: 'pdf' | 'csv' | 'json') {
    if (disabled) return
    setExporting(true)
    try {
      let file: Blob
      if (format === 'pdf') {
        const { createPdfBlob } = await import('./reportPdf')
        file = await createPdfBlob({
          definition, rows: filtered, globalConfig: pdfConfig,
          overrides: { subtitle: status ? `Situação: ${status}` : 'Todas as situações' },
        })
      } else if (format === 'csv') {
        file = new Blob([datasetToCsv(dataset)], { type: 'text/csv;charset=utf-8' })
      } else {
        file = new Blob([datasetToJson(dataset)], { type: 'application/json;charset=utf-8' })
      }
      downloadFile(file, `${definition.slug}.${format}`)
      toast(`Download de ${definition.name} em ${format.toUpperCase()} iniciado.`, { tone: 'success' })
    } catch {
      toast(`Falha ao gerar o ${format.toUpperCase()}. Tente exportar novamente.`, { tone: 'danger' })
    } finally {
      setExporting(false)
    }
  }

  function changeStatus(value: string) {
    setStatus(value)
    setPage(1)
  }

  return (
    <CmPage as="section" fullWidth padding="none" gap="lg">
      <CmPageHeader layout="wrap" title={definition.name} description={definition.description} actions={
        <CmButtonGroup aria-label="Exportação do relatório">
          <CmButton tone="primary" icon={<Download size={16} aria-hidden="true" />}
            disabled={disabled} loading={exporting} loadingLabel="Gerando arquivo"
            onClick={() => void exportFile('pdf')}>Exportar PDF</CmButton>
          <CmDropdownMenu align="end" keyboardNavigation dismissOnEscape
            trigger={({ open, ref, toggle, onKeyDown }) => (
              <CmButton ref={ref} tone="primary" iconOnly disabled={disabled}
                aria-label="Outros formatos" aria-haspopup="menu" aria-expanded={open}
                onClick={toggle} onKeyDown={onKeyDown} icon={<ChevronDown size={16} aria-hidden="true" />} />
            )}
            items={[
              { id: 'csv', label: 'Baixar CSV', onSelect: () => void exportFile('csv') },
              { id: 'json', label: 'Baixar JSON', onSelect: () => void exportFile('json') },
            ]}
          />
        </CmButtonGroup>
      } />
      <CmCard bodyPadding="md">
        <CmStack gap="md">
          <CmRow align="end" justify="between" gap="md" wrap>
            <CmCol grow width="12rem" maxWidth="min(100%, 16rem)">
              <StatusFilter id="report-status" value={status} onChange={changeStatus}
                options={statusOptions.map(label => ({ value: label, label }))} />
            </CmCol>
            <CmText inline tone="muted" aria-live="polite">
              {filtered.length} {filtered.length === 1 ? 'registro' : 'registros'}
            </CmText>
          </CmRow>
          <CmDataTable columns={columns} data={dataset.rows.slice(offset, offset + pageSize)}
            rowKey={(_, index) => String(rowKey(filtered[offset + index]))}
            scrollAreaLabel={definition.name} density="compact" tableMinWidth={760}
            manualPagination totalRows={filtered.length} page={currentPage} onPageChange={setPage}
            rowsPerPage={pageSize} onRowsPerPageChange={setPageSize} rowsPerPageOptions={[12, 24, 48]}
            emptyTitle="Nenhum registro encontrado"
            emptyDescription={status ? 'Consulte as demais situações para ver outros registros.' : 'Os registros cadastrados no módulo aparecem aqui.'}
            emptyIcon={<FileSearch aria-hidden="true" />} emptyActionLabel={status ? 'Limpar filtro' : undefined}
            onEmptyAction={status ? () => changeStatus('') : undefined} />
        </CmStack>
      </CmCard>
    </CmPage>
  )
}
