import { rm } from 'node:fs/promises'
import { join } from 'node:path'

const REMOVE_BY_AGENT = {
  claude: ['.cursor', '.github/copilot-instructions.md'],
  codex: ['.cursor', '.github/copilot-instructions.md', 'CLAUDE.md', '.claude'],
  cursor: ['CLAUDE.md', '.claude', '.github/copilot-instructions.md'],
  copilot: ['CLAUDE.md', '.claude', '.cursor'],
  all: [],
  none: ['CLAUDE.md', '.claude', '.cursor', '.github/copilot-instructions.md', 'AGENTS.md'],
}

/** Keep only the selected agent's config files; remove the rest. */
export async function applyAgent(dest, agent) {
  for (const rel of REMOVE_BY_AGENT[agent]) {
    await rm(join(dest, rel), { recursive: true, force: true })
  }
}
