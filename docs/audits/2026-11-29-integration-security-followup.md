# paperclip security hardening follow-up, November 29, 2026

Audited `main` from `0c5547d736dc3333822021af58d0ec01fbbcfda4` through code commit `ee7f854def50aae94515d9e66af3706b389026cf`. The review covered Paperclip execution supervision, command environments, Win32 cleanup and artifact/package verification.

| Priority | Area | Finding | Evidence | Correction and status |
|---|---|---|---|---|
| P0 | Windows process cleanup | The Windows cleanup subprocess resolved its executable by name and had no independent deadline. Cleanup could therefore depend on PATH and leave pipe handles open on failure. | `src/runtime/execute-kujo.ts` and `tests/hardening.spec.ts` | Fixed. Resolve the operating system utility under the drive-qualified Windows system directory. Bound cleanup to two seconds, fall back to direct-child termination, and close capture streams. Retain subprocess request and receipt contracts. |

## Coverage

Reviewed relevant trust boundaries, input and path handling, failure and resource bounds, concurrency and retry behavior, public contracts, dependencies, fixture checks, package verification and documentation. Prior reports retain the broader inventory. Cleanup, benchmarking and model-context measurements fell outside this security pass. No other repositories require coordinated changes.

## Verification

The baseline passed the protected-branch matrix at pull request 107. Candidate `npm run typecheck`, `npm test -- --reporter=verbose tests/hardening.spec.ts tests/supervisor.spec.ts` (34 tests), `npm run components:verify`, `npm run supply-chain:verify`, `npm run build` and `npm run pack:verify` passed locally. Hosted Windows verification is the platform gate. `git diff --check` passed.
