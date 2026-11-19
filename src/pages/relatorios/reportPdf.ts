import type { ReportRenderInput } from '@cosmemilton/report'
import { createReportDocument } from '@cosmemilton/report/pdf'
import { pdf } from '@react-pdf/renderer'

export function createPdfBlob<T>(input: ReportRenderInput<T>) {
  const document = createReportDocument(input)
  return pdf(document as Parameters<typeof pdf>[0]).toBlob()
}
