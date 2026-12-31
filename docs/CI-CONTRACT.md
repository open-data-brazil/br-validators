# CI Contract — `main` must stay green

> **Rule:** nothing reaches `main` unless every required CI workflow is green.
> Direct pushes to `main` are forbidden for agents and contributors; use a PR from
> `developing` (or a feature branch) and wait for all required checks.

## Required checks

| Check (workflow job) | Workflow | Runs when | Local equivalent |
|----------------------|----------|-----------|------------------|
| `test` | [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) | every push/PR | `pnpm verify` |
| `docs` | [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) | every push/PR | `pnpm docs:api && pnpm --filter @br-validators/docs test && pnpm docs:build` |
| `playground smoke` | [`.github/workflows/e2e.yml`](../.github/workflows/e2e.yml) | changes under `apps/playground/**`, `packages/br-validators/**`, `pnpm-lock.yaml` or the workflow | `pnpm --filter @br-validators/playground test:e2e` |
| Bundle budgets | [`.github/workflows/bundle-sizes.yml`](../.github/workflows/bundle-sizes.yml) | schedule, tags and PRs touching `packages/br-validators/**`, `data/bundle-sizes/**` or measurement scripts | `pnpm measure:bundle-sizes && pnpm check:bundle-budgets` |

`test` includes the shared validation battery (`pnpm test:battery`), lint, typecheck,
100% core/CLI coverage, script tests, subpath integration and all builds.

## Mandatory local gate before pushing

Install the local hook once:

```bash
pnpm hooks:install            # git config core.hooksPath .githooks
pnpm --filter @br-validators/playground exec playwright install chromium
```

Then before any push that can reach `main`:

```bash
pnpm verify:ci                # pnpm verify + Playwright playground smoke
```

`.githooks/pre-push` runs `pnpm verify:ci` automatically when a push targets
`refs/heads/main` (skip only in an emergency with `SKIP_CI_CONTRACT=1`, and never
merge/push with a red check).

## Why this exists

The playground URL-state change (2026-12-31) passed `CI / test` but broke
`E2E / playground smoke` on `main`: a hydration effect called `history.replaceState`
with the old pathname during Next.js client navigation, so the PWA smoke test
`sidebar navigates from home to PIX` landed on `/?input=...` instead of `/pix`.
`main` branch protection required only `test`, so the regression merged before E2E ran.

Mitigations now in place:

1. `playground smoke` and `docs` are required status checks on `main` in addition to `test`.
2. `pnpm verify:ci` and `.githooks/pre-push` run the same E2E suite locally before pushing.
3. `DocumentWorkspace` persists URL state only after navigation settles and only after
   user interaction, and E2E covers URL hydration/editing (`apps/playground/e2e/smoke.spec.ts`).

## Ownership

- Maintainers keep `main` branch protection aligned with the table above.
- Any new workflow job that can fail on `main` must be added to the required checks
  and to this contract in the same PR.
