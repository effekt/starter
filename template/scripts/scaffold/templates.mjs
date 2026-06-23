/**
 * Stub templates for `pnpm gen` (scripts/scaffold/gen.mjs). Each returns file
 * contents; the generator runs `biome check --write` over the output so stubs
 * are gate-compliant by construction. Kept deliberately terse — the 200-line
 * budget is for real code, not boilerplate.
 */

const clientDirective = (isClient) => (isClient ? "'use client'\n\n" : '')

// ── design system (colocated component folder under packages/ui) ────────────

export function uiComponent(name, { isClient }) {
  return `${clientDirective(isClient)}import { cn } from '../../lib/cn'
import type { ${name}Props } from './${name}.types'

/** TODO: describe ${name}. */
export function ${name}({ children, className }: ${name}Props) {
  return <div className={cn(className)}>{children}</div>
}
`
}

export function uiTypes(name) {
  return `import type { ReactNode } from 'react'

/** Props for ${name}. */
export interface ${name}Props {
  children?: ReactNode
  className?: string
}
`
}

export function uiStories(name, { group }) {
  return `import type { Meta, StoryObj } from '@storybook/react-vite'
import { ${name} } from './${name}'

const meta = {
  title: '${group}/${name}',
  component: ${name},
} satisfies Meta<typeof ${name}>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
`
}

export function uiTest(name) {
  return `import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ${name} } from './${name}'

describe('${name}', () => {
  it('renders', () => {
    const { container } = render(<${name} />)
    expect(container).toBeTruthy()
  })
})
`
}

// ── app (kind-spread: components/{server,client}, hooks/, stores/) ───────────

export function webComponent(name, { isClient }) {
  return `${clientDirective(isClient)}/** TODO: describe ${name}. */
export function ${name}() {
  return <section />
}
`
}

export function webTest(name) {
  return `import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ${name} } from '../${name}'

describe('${name}', () => {
  it('renders', () => {
    const { container } = render(<${name} />)
    expect(container).toBeTruthy()
  })
})
`
}

// ── shared extras ───────────────────────────────────────────────────────────

export function componentHook(name) {
  return `import { useState } from 'react'

/** Local state for ${name}. */
export function use${name}() {
  const [isOpen, setIsOpen] = useState(false)

  return { isOpen, setIsOpen }
}
`
}

export function componentStore(name) {
  return `type Listener = () => void

const listeners = new Set<Listener>()
let state = false

function emit() {
  for (const listener of listeners) {
    listener()
  }
}

export function subscribe${name}(listener: Listener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function get${name}Snapshot(): boolean {
  return state
}

export function get${name}ServerSnapshot(): boolean {
  return false
}

export function set${name}State(next: boolean) {
  state = next
  emit()
}
`
}

export function componentConstants(name, constName) {
  return `export const ${constName} = {
  // TODO: ${name} defaults
} as const
`
}
