import { withSource } from '../source'
import { choices } from './choices'
import { fields } from './fields'
import { workflows } from './workflows'

export const examples = {
  ...withSource('formularios/choices.tsx', choices),
  ...withSource('formularios/fields.tsx', fields),
  ...withSource('formularios/workflows.tsx', workflows),
}
