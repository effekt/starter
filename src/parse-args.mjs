/**
 * Parse argv into a project name and flags. Supports `--agent <v>` / `--agent=<v>`,
 * `--no-<feature>` toggles, bare `--<flag>`, and `--yes` / `-y`.
 */
export function parseArgs(args) {
  const flags = {}
  let name
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i]
    if (arg === '--yes' || arg === '-y') flags.yes = true
    else if (arg === '--agent') flags.agent = args[(i += 1)]
    else if (arg.startsWith('--agent=')) flags.agent = arg.slice('--agent='.length)
    else if (arg.startsWith('--no-')) flags[arg.slice('--no-'.length)] = false
    else if (arg.startsWith('--')) flags[arg.slice(2)] = true
    else if (name === undefined) name = arg
  }
  return { name, flags }
}
