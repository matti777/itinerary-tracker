#!/usr/bin/env bash
# Publish the built PWA in build/ to GitHub Pages for the current GitHub repository.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
REMOTE="${REMOTE:-origin}"
PAGES_BRANCH="${PAGES_BRANCH:-gh-pages}"
BUILD_DIR="${BUILD_DIR:-build}"

cd "$ROOT"

if [[ ! -f "$BUILD_DIR/index.html" ]]; then
  echo "Build the PWA first ($BUILD_DIR/index.html is missing)." >&2
  exit 1
fi

remote_url="$(git remote get-url "$REMOTE" 2>/dev/null || true)"
if [[ -z "$remote_url" ]]; then
  remote_url="$(git remote -v | awk '/github\.com/ && /\(push\)/ {print $2; exit}')"
fi
if [[ -z "$remote_url" ]]; then
  echo "No GitHub remote found. Add one, for example:" >&2
  echo "  git remote add origin git@github.com:OWNER/REPO.git" >&2
  exit 1
fi

if [[ "$remote_url" =~ github\.com[:/]([^/]+)/([^/]+)$ ]]; then
  owner="${BASH_REMATCH[1]}"
  repo="${BASH_REMATCH[2]%.git}"
else
  echo "Remote is not a GitHub repository: $remote_url" >&2
  exit 1
fi

if [[ "$repo" == "${owner}.github.io" ]]; then
  pages_url="https://${owner}.github.io/"
else
  pages_url="https://${owner}.github.io/${repo}/"
fi

if ! git rev-parse --verify HEAD >/dev/null 2>&1; then
  echo "Create at least one commit before deploying." >&2
  exit 1
fi

tmpdir="$(mktemp -d "${TMPDIR:-/tmp}/itinerary-pages.XXXXXX")"
cleanup() { rm -rf "$tmpdir"; }
trap cleanup EXIT

rsync -a "$BUILD_DIR/" "$tmpdir/"
touch "$tmpdir/.nojekyll"

if git ls-remote --exit-code --heads "$remote_url" "$PAGES_BRANCH" >/dev/null 2>&1; then
  git clone --quiet --branch "$PAGES_BRANCH" --single-branch "$remote_url" "$tmpdir/repo"
  find "$tmpdir/repo" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
  rsync -a --exclude 'repo/' "$tmpdir/" "$tmpdir/repo/"
  cd "$tmpdir/repo"
else
  mkdir "$tmpdir/repo"
  rsync -a --exclude 'repo/' "$tmpdir/" "$tmpdir/repo/"
  cd "$tmpdir/repo"
  git init --quiet
  git checkout --quiet -b "$PAGES_BRANCH"
  git remote add origin "$remote_url"
fi

git add -A
if git diff --cached --quiet; then
  echo "GitHub Pages is already up to date."
  echo "$pages_url"
  exit 0
fi

git -c user.name="$(git -C "$ROOT" config user.name || echo "Itinerary Tracker")" \
    -c user.email="$(git -C "$ROOT" config user.email || echo "noreply@localhost")" \
    commit --quiet -m "Deploy PWA to GitHub Pages"
git push --quiet origin "$PAGES_BRANCH"

echo "Deployed to GitHub Pages:"
echo "  $pages_url"
echo "If the site is not live yet, enable Pages from the $PAGES_BRANCH branch in repository Settings."
