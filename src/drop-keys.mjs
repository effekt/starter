/** Delete the given keys from an object, in place. No-op when the object is absent. */
export function dropKeys(obj, keys) {
  if (!obj) return
  for (const key of keys) delete obj[key]
}
