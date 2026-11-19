import { defineConfig } from 'vite'

export default defineConfig({
  base: process.env.AURORA_BASE_PATH || '/',
  // O registro das fontes e o documento precisam usar a mesma instância no navegador.
  resolve: { dedupe: ['pdfkit'] },
  // Evita que o Vite recarregue a página no meio da primeira exportação em desenvolvimento.
  optimizeDeps: { include: ['@cosmemilton/report/pdf', '@react-pdf/renderer'] },
})
