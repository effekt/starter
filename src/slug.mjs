/** kebab-case, npm-package-safe slug from arbitrary input. */
export function toSlug(input) {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-~]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
}
