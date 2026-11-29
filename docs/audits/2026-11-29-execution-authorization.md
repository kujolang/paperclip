# Authorization hardening, 2026-11-29

Baseline commit `98548ff7e5231330ec3930ccc14ed9cc5e1e0586`. This pass used repeated source inspection of the authorization and subprocess boundaries and focused regression checks.

Reviewed the handoff between host confirmation, queued start, database claim, input preparation, and process launch. The coordinator now revalidates authority after preparation and records stale requests that have lost it.

Two execution fixtures change the issue assignee or confirmation during preparation and check that the invocation never starts. Verification uses npm run verify and the protected-branch compatibility matrix.
