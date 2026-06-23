/** Build the GitHub Actions CI workflow from the selected tooling. */
export function ciConfig(o) {
  const steps = ['      - name: Lint + format (Biome)', '        run: pnpm check']
  if (o.determinism) steps.push('', '      - name: Catalogs up to date', '        run: pnpm catalog:check')
  steps.push('', '      - name: Typecheck', '        run: pnpm typecheck')
  if (o.tests) steps.push('', '      - name: Test', '        run: pnpm test')
  if (o.jscpd) steps.push('', '      - name: Duplication', '        run: pnpm dupes')
  steps.push('', '      - name: Build', '        run: pnpm build')

  return `name: CI

on:
  push:
    branches: [main]
  pull_request:

jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm

      - run: pnpm install

${steps.join('\n')}
`
}
