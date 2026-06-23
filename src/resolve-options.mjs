import { stdin, stdout } from 'node:process'
import { createInterface } from 'node:readline/promises'
import { AGENTS, TOOLING } from './constants.mjs'

/**
 * Resolve the final option set: flags win, then interactive prompts, then
 * defaults (agent `claude`, every tool on). Non-interactive runs use defaults.
 */
export async function resolveOptions(flags, interactive) {
  if (flags.agent && !AGENTS.includes(flags.agent)) {
    throw new Error(`--agent must be one of: ${AGENTS.join(', ')}`)
  }

  const rl = interactive ? createInterface({ input: stdin, output: stdout }) : null
  const ask = async (q, fallback) => {
    if (!rl) return fallback
    const answer = (await rl.question(q)).trim()
    return answer === '' ? fallback : answer
  }

  try {
    let agent = flags.agent
    if (!agent && rl) {
      const choice = await ask(`Agent config? (${AGENTS.map((a, i) => `${i + 1} ${a}`).join('  ')}) [1]: `, '1')
      agent = AGENTS[Number(choice) - 1] ?? (AGENTS.includes(choice) ? choice : 'claude')
    }
    agent ??= 'claude'

    const opts = { agent }
    for (const { key, label } of TOOLING) {
      if (key in flags) {
        opts[key] = flags[key] !== false
      } else {
        const answer = await ask(`Include ${label}? [Y/n]: `, 'y')
        opts[key] = answer.toLowerCase().startsWith('y')
      }
    }
    return opts
  } finally {
    rl?.close()
  }
}
