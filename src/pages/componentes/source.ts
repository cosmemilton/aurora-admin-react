import type { ComponentExample } from './types'

export type ExampleWithSource = ComponentExample & { source: string }

export function withSource(source: string, examples: Record<string, ComponentExample & { source?: string }>): Record<string, ExampleWithSource> {
  return Object.fromEntries(Object.entries(examples).map(([name, example]) => [name, { source, ...example }]))
}
