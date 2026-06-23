/** Resolve `<!--if:KEY-->…<!--/if:KEY-->` blocks against the feature flags, keeping the body when the flag is truthy. */
export function stripDocSections(content, flags) {
  return content
    .replace(/[^\S\n]*<!--if:(\w+)-->\n([\s\S]*?)[^\S\n]*<!--\/if:\1-->\n?/g, (_, key, body) =>
      flags[key] ? body : ''
    )
    .replace(/\n{3,}/g, '\n\n')
}
