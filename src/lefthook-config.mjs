/** Build lefthook.yml from the selected tooling. */
export function lefthookConfig(o) {
  const sections = []

  const preCommit = [
    '# Local git hooks (lefthook) — mirror the CI gates on staged/changed files so',
    '# problems surface before they reach CI. Installed by the root `prepare` script.',
    'pre-commit:',
    '  parallel: true',
    '  commands:',
    '    biome:',
    '      glob: "*.{ts,tsx,js,jsx,mjs,cjs,json,jsonc,css}"',
    '      run: pnpm exec biome check --write --no-errors-on-unmatched {staged_files}',
    '      stage_fixed: true',
  ]
  if (o.determinism) preCommit.push('    catalog:', '      run: pnpm catalog:check')
  sections.push(preCommit.join('\n'))

  if (o.commitlint) {
    sections.push(
      ['commit-msg:', '  commands:', '    commitlint:', '      run: pnpm exec commitlint --edit {1}'].join(
        '\n'
      )
    )
  }

  const prePush = ['pre-push:', '  parallel: true', '  commands:', '    typecheck:', '      run: pnpm typecheck']
  if (o.tests) prePush.push('    test:', '      run: pnpm test')
  sections.push(prePush.join('\n'))

  return `${sections.join('\n\n')}\n`
}
