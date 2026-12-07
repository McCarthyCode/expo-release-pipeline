#!/usr/bin/env bash
# Fetches RealWorld's official Playwright suite (specs/e2e of
# realworld-apps/realworld) at a pinned commit into e2e/realworld/.
# Bump REALWORLD_SHA to take a newer suite, in its own PR.
set -euo pipefail

REALWORLD_SHA=4248dbe042138a357578c15a655a38c12abba353
REALWORLD_REPO=https://github.com/realworld-apps/realworld.git

dir="$(cd "$(dirname "$0")" && pwd)/realworld"
rm -rf "$dir"
mkdir -p "$dir"
cd "$dir"
git init -q
git remote add origin "$REALWORLD_REPO"
git sparse-checkout set specs/e2e
git fetch -q --depth 1 origin "$REALWORLD_SHA"
git checkout -q FETCH_HEAD
echo "RealWorld e2e suite at $(git rev-parse HEAD) in e2e/realworld/specs/e2e"
