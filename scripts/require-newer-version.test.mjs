import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { chmodSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { after, test } from "node:test"
import { fileURLToPath } from "node:url"

const script = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  ".github/scripts/require-newer-version.sh",
)
const dir = mkdtempSync(join(tmpdir(), "require-newer-"))
after(() => rmSync(dir, { recursive: true, force: true }))

// A fake `gh` that answers the tag listing from FAKE_TAGS with the real --jq filter.
const gh = join(dir, "gh")
writeFileSync(
  gh,
  `#!/usr/bin/env bash
filter=""
args=("$@")
for ((i = 0; i < \${#args[@]}; i++)); do
  if [[ "\${args[i]}" == "--jq" ]]; then filter="\${args[i + 1]}"; fi
done
case "$*" in
  */git/matching-refs/tags/*)
    if [[ "\${FAKE_GH_FAIL:-}" == "1" ]]; then echo "HTTP 502" >&2; exit 1; fi
    printf '%s' "$FAKE_TAGS" | jq -r "$filter" ;;
  *) exit 1 ;;
esac
`,
)
chmodSync(gh, 0o755)

function run({ tag = "v1.2.3", tags = [], fail = false } = {}) {
  const r = spawnSync("bash", [script], {
    encoding: "utf8",
    env: {
      ...process.env,
      PATH: `${dir}:${process.env.PATH}`,
      GH_REPO: "owner/repo",
      TAG: tag,
      FAKE_TAGS: JSON.stringify(tags.map((t) => ({ ref: `refs/tags/${t}` }))),
      FAKE_GH_FAIL: fail ? "1" : "",
    },
  })
  return { code: r.status, out: r.stdout + r.stderr }
}

test("a failing tag lookup fails closed with an error annotation", () => {
  const r = run({ tags: ["v1.0.0"], fail: true })
  assert.equal(r.code, 1, r.out)
  assert.match(r.out, /::error::Could not list the release tags/)
})

test("a failing lookup is refused even when no tag would be listed", () => {
  const r = run({ tags: [], fail: true })
  assert.equal(r.code, 1, r.out)
})

test("no vX.Y.Z tag after a successful lookup is the first release and passes", () => {
  for (const tags of [[], ["vnext", "v1.2", "v1.2.3-rc1"]]) {
    const r = run({ tags })
    assert.equal(r.code, 0, r.out)
    assert.match(r.out, /Latest existing tag: <none>/)
  }
})

test("a greater version passes, comparing numerically", () => {
  assert.equal(run({ tag: "v0.10.0", tags: ["v0.9.0", "v0.2.0"] }).code, 0)
  assert.equal(run({ tag: "v1.0.0", tags: ["v0.99.99"] }).code, 0)
})

test("an equal or lower version is refused", () => {
  const eq = run({ tag: "v0.9.0", tags: ["v0.9.0"] })
  assert.equal(eq.code, 1, eq.out)
  assert.match(eq.out, /must be strictly greater than the latest tag v0\.9\.0/)
  const lower = run({ tag: "v0.2.0", tags: ["v0.10.0", "v0.9.0"] })
  assert.equal(lower.code, 1, lower.out)
})

test("a malformed TAG is refused", () => {
  assert.equal(run({ tag: "1.2.3" }).code, 1)
  assert.equal(run({ tag: "" }).code, 1)
})
