/**
 * Build turbo.json from the selected tooling. Generated as a string (not via
 * JSON.stringify) so short arrays stay inline, matching Biome's formatter.
 */
export function turboConfig(o) {
  const tasks = [
    `    "build": {
      "dependsOn": ["^build"],
      "inputs": ["$TURBO_DEFAULT$", ".env*"],
      "outputs": [".next/**", "!.next/cache/**", "dist/**"]
    }`,
    `    "dev": {
      "cache": false,
      "persistent": true
    }`,
    `    "typecheck": {
      "dependsOn": ["^typecheck"]
    }`,
  ]
  if (o.tests) {
    tasks.push(`    "test": {
      "dependsOn": ["^build"]
    }`)
  }
  if (o.determinism) tasks.push('    "catalog:check": {}')

  return `{
  "$schema": "https://turbo.build/schema.json",
  "ui": "tui",
  "tasks": {
${tasks.join(',\n')}
  }
}
`
}
