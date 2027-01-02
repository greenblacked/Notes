import assert from "node:assert/strict"
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { test } from "node:test"
import { copyMermaidAssets } from "./mermaid-assets.mjs"

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), "notes-mermaid-"))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const dist = join(root, "dist")
  const destination = join(root, "vendor", "mermaid")
  mkdirSync(join(dist, "chunks", "esm"), { recursive: true })
  writeFileSync(join(dist, "mermaid.esm.min.mjs"), 'import("./chunks/diagram-flowchart.mjs")')
  writeFileSync(join(dist, "chunks", "esm", "diagram-flowchart.mjs"), "unminified")
  return { dist, destination }
}

test("Mermaid 13 assets preserve minified entry and lazy chunk paths only", (t) => {
  const { dist, destination } = fixture(t)
  writeFileSync(join(dist, "chunks", "diagram-flowchart.mjs"), "diagram")
  writeFileSync(join(dist, "chunks", "chunk-hash.mjs"), "shared")
  writeFileSync(join(dist, "chunks", "extra.txt"), "not a module")
  copyMermaidAssets(dist, destination)
  assert.deepEqual(readdirSync(join(destination, "chunks")).sort(), [
    "chunk-hash.mjs",
    "diagram-flowchart.mjs",
  ])
  assert.equal(
    readFileSync(join(destination, "mermaid.esm.min.mjs"), "utf8"),
    'import("./chunks/diagram-flowchart.mjs")',
  )
  assert.equal(
    readFileSync(join(destination, "chunks", "diagram-flowchart.mjs"), "utf8"),
    "diagram",
  )
})

test("Mermaid asset copying fails when the minified chunks are missing", (t) => {
  const { dist, destination } = fixture(t)
  assert.throws(() => copyMermaidAssets(dist, destination), /no minified ESM chunks/)
})
