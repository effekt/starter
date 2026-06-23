import { readFile, writeFile } from 'node:fs/promises'

/** Read a JSON file, mutate it via the callback, and write it back 2-space formatted. */
export async function editJson(path, mutate) {
  const obj = JSON.parse(await readFile(path, 'utf8'))
  mutate(obj)
  await writeFile(path, `${JSON.stringify(obj, null, 2)}\n`)
}
