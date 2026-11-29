# Paperclip security hardening, November 29, 2026

The `main` review starts at `d11daadb0431efabd7854cfb3311a830956e16dd` and ends at code commit `13cd0fd537888872a960829cce11eb2571341d7f`. Kujo for Paperclip runs pinned Kujo components inside Paperclip’s local host integration. This pass used a separate checkout so the pre-existing local Eval commit stayed independent.

| ID | Priority | Area | Finding | Evidence | Correction | Status |
|---|---|---|---|---|---|---|
| PC-1 | P0 | Assurance evidence | The collector copied native output trees before applying retention limits. | `src/features/assurance/native.ts`, `tests/assurance.spec.ts` | Read evidence in place under one shared byte, entry, file-count and depth budget. Keep existing virtual evidence paths and skip Muzzle execution scratch. | Fixed |
| PC-2 | P0 | Process ownership | A normally exiting POSIX child could leave owned descendants alive. A forced stop could also remain tied to open capture handles. | `src/runtime/execute-kujo.ts`, `tests/hardening.spec.ts` | Stop the process group after normal exit and close capture streams at forced termination. | Fixed |
| PC-3 | P0 | Git fallback | The fallback used general Git diff processing and opened untracked paths directly for line counts. | `src/features/review/git-fallback.ts`, `tests/hardening.spec.ts` | Disable external diff and text conversion. Count lines only from bounded, identity-checked regular descriptors with an aggregate scan budget. Keep unreadable and linked paths as inventory metadata. | Fixed |

## Coverage and compatibility

Reviewed Git and workspace admission, native component provenance, feature and approval gating, execution lifetimes, evidence collection, bounded result schemas and dependency/package gates. The public tool schema, bundle pins, documented process timeout and supported host versions are unchanged. Evidence collection preserves hashes and relative artifact paths. When collection cannot establish bounded evidence, the coordinator leaves the execution outcome unconfirmed.

The security-only scope included relevant filesystem and process resources, failure recovery, concurrency, agent result and replay surfaces, dependencies, CI and documentation. General cleanup, benchmarks and model token measurements were outside scope. The artifact path now uses one read pass without a temporary copy.

## Verification

- `npm ci --ignore-scripts` passed. Baseline `npm run verify` reached Vitest, where some host timing fixtures exceeded fixed deadlines under local load.
- Candidate `npm run typecheck` and `npm test -- --reporter=verbose tests/assurance.spec.ts tests/hardening.spec.ts` passed. The focused run covered 36 tests, including the new evidence, subprocess and Git guards.
- Candidate `npm run components:verify`, `npm run supply-chain:verify`, `npm run build`, `npm run pack:verify`, `npm audit --json` and `git diff --check` passed. npm reported zero advisories.
- The first full Node 24 candidate run was interrupted when local storage filled. A clean `npm run verify` retry on Node 24.22.1 passed all gates, with 357 tests passing and two skips. The hosted verification matrix is the protected-branch gate for this change.

No package release was run.
