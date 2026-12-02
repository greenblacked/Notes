#!/usr/bin/env bash
# Fails unless $TAG (vX.Y.Z) is strictly greater than the latest existing vX.Y.Z tag. Used by
# cut-release.yml before it tags. Fails closed: if the tag lookup itself errors, the check fails.
# No vX.Y.Z tag at all (the lookup succeeded and returned none) is the first release and passes.
# Requires GH_TOKEN (contents: read), GH_REPO and TAG in the env.
set -Eeuo pipefail

if [[ ! "${TAG:-}" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  echo "::error::TAG must be vX.Y.Z, got '${TAG:-}'."
  exit 1
fi

# gh runs on its own so an API failure is an error, not "no tag yet".
if ! refs="$(gh api --paginate "repos/$GH_REPO/git/matching-refs/tags/v" --jq '.[].ref')"; then
  echo "::error::Could not list the release tags to check that $TAG is greater than the latest one."
  exit 1
fi
latest="$(printf '%s\n' "$refs" \
  | sed 's#^refs/tags/##' \
  | grep -E '^v[0-9]+\.[0-9]+\.[0-9]+$' \
  | sort -V | tail -n 1 || true)"
echo "Latest existing tag: ${latest:-<none>}"
if [[ -z "$latest" ]]; then
  exit 0
fi
if [[ "$TAG" == "$latest" ]] || [[ "$(printf '%s\n%s\n' "$latest" "$TAG" | sort -V | tail -n 1)" != "$TAG" ]]; then
  echo "::error::$TAG must be strictly greater than the latest tag $latest."
  exit 1
fi
