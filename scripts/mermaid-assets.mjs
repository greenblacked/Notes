import { cpSync, mkdirSync, readdirSync } from "node:fs"
import { join } from "node:path"

// Mermaid 13's minified ESM entry loads its lazy modules from dist/chunks/.
// Preserve those relative URLs without publishing the unminified chunks/esm/ tree.
export function copyMermaidAssets(dist, destination) {
  const source = join(dist, "chunks")
  const target = join(destination, "chunks")
  const chunks = readdirSync(source, { withFileTypes: true }).filter(
    (entry) => entry.isFile() && entry.name.endsWith(".mjs"),
  )
  if (chunks.length === 0) throw new Error("Mermaid distribution contains no minified ESM chunks")

  mkdirSync(target, { recursive: true })
  cpSync(join(dist, "mermaid.esm.min.mjs"), join(destination, "mermaid.esm.min.mjs"))
  for (const chunk of chunks) {
    cpSync(join(source, chunk.name), join(target, chunk.name))
  }
}
