import { withSource } from '../source'
import { compositionExamples } from './composicao'
import { workspaceExamples } from './oficina'
import { panelExamples } from './paineis'

export const examples = {
  ...withSource('estrutura/composicao.tsx', compositionExamples),
  ...withSource('estrutura/oficina.tsx', workspaceExamples),
  ...withSource('estrutura/paineis.tsx', panelExamples),
}
