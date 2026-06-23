import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))

export const TEMPLATE_DIR = join(HERE, '..', 'template')
export const PLACEHOLDER = '__PROJECT_NAME__'

export const AGENTS = ['claude', 'codex', 'cursor', 'copilot', 'all', 'none']

export const TOOLING = [
  { key: 'tests', label: 'Vitest tests' },
  { key: 'lefthook', label: 'lefthook git hooks' },
  { key: 'commitlint', label: 'commitlint (conventional commits)' },
  { key: 'jscpd', label: 'jscpd duplication check' },
  { key: 'ci', label: 'GitHub Actions CI' },
  { key: 'determinism', label: 'gen + catalog determinism system' },
]

/** Extensions whose contents may carry the project-name placeholder. */
export const TEXT_EXT = new Set([
  '.ts', '.tsx', '.js', '.mjs', '.cjs', '.json', '.jsonc', '.md', '.css', '.yaml', '.yml', '.html',
])
