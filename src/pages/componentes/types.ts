import type { ComponentType } from 'react'

export type ExampleSection = {
  title: string
  description?: string
  demo: ComponentType
  wide?: boolean
  /** Embed examples that own a document, heading hierarchy, or theme in an independent frame. */
  frame?: 'basic' | 'advanced'
}

export type ComponentExample = {
  sections: ExampleSection[]
}
