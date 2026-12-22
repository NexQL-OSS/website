---
name: release
description: >-
  Release the NexQL website (Astro on Vercel) — pick the semver bump from the
  content/feature changes since the last tag, build, bump package.json, tag,
  create the GitHub Release, and verify the production deployment. Use to
  release, tag, or ship the website.
disable-model-invocation: true
---

# Release NexQL Website

`$ARGUMENTS` may be `patch`, `minor`, `major`, or `X.Y.Z`. If empty, compute and confirm (step 2).

Never add a Claude credit to commits, tags, or release notes. The user is the sole author. Commit, tag, push, and any production deploy need the user's yes.

## What a release is

No binaries. `package.json` is `0.0.0` and the repo has no tags, so the first release starts the history: the script counts every commit from `0.0.0`. A release is a version, a `vX.Y.Z` tag, a GitHub Release, and a healthy Vercel production build (static Astro output in `dist/`). Deploys come from pushes to `main`; confirm that in the Vercel project settings.

The site pins product versions copied from other repos (core, mcp, themes, desktop). Refresh them first so the release does not ship stale numbers.

## Steps

### 1. Preflight and sync

```bash
git status --short && git branch --show-current       # clean, main
git fetch --tags
npm ci
npm run sync:manifest && npm run sync:themes && npm run sync:mcp-tools   # pulls from sibling repos
git status --short                                     # review what the sync changed
npm run build
npm run check:copy                                     # removed claims must not come back
```

The sync scripts read sibling checkouts (`../core`, `../mcp`, `../vsc-themes`). If a sibling is not on its release tag, stop and ask. In core, also check the release-version strings listed in `core/.claude/skills/release/VERSION_SITES.md`.

### 2. Choose the bump

```bash
.claude/skills/release/suggest-bump.sh
```

| Since last tag | Bump (0.x → one level lower) |
|----------------|------------------------------|
| redesign, URL or route changes that break links (`!:`) | major (0.x: minor) |
| 1+ new page, section or feature | minor (0.x: patch; 3+ features: minor) |
| fixes, copy and version refreshes | patch |
| docs/chore/ci only | no release |

Read the `other` bucket and move commits by hand. Show the counts and proposed version, then wait.

### 3. Bump

```bash
npm version X.Y.Z --no-git-tag-version
```

### 4. Commit, tag, push (ask first)

```bash
git add -A
git commit -m "chore(release): X.Y.Z"
git tag -a "vX.Y.Z" -m "vX.Y.Z"
git push origin main "vX.Y.Z"
gh release create "vX.Y.Z" --title "vX.Y.Z" --notes-file <notes>
```

Notes: `### Features` / `### Fixes` from step 2, omitting empty ones. Write the file in the scratchpad, not the repo.

### 5. Verify the deployment

Vercel MCP (`list_deployments`, `get_deployment`) or `vercel ls --prod | head -3`. Production for this commit must be `READY`. Load `/`, a docs page, the sitemap, and one rewrite from `vercel.json`. Fix forward on failure and bump the patch; roll back with `vercel rollback` only after asking.

### 6. Report

Tag, release URL, deployment URL and state.
