# Compatibility sweep — 2026-12-09

Qualification in progress; final observed results are recorded below before merging. This report does not certify a shared deployment.

## Reproducible baseline

Canonical origin main was `5cc084c` (plugin0.3.0, SDK2026.1117.0, Kujo runtime1.10.0,19 pinned components). The original checkout `/Users/robertdevore/2026/Kujolang/kujo-repos/paperclip` was tracked-clean on local main `8c2e1664b36cc5dde0171405c5277f2b69a663db`, ahead1/behind6. Its unpublished Eval change is preserved without resetting, rebasing or publishing. All sweep changes use isolated branch `codex/paperclip-sweep-2026-12-09`. Origin remains `git@github.com:kujolang/paperclip.git`; SSH authentication failed, so authenticated HTTPS fetch/push is used without changing repository/global configuration.

The separate host source `/Users/robertdevore/2026/paperclip` remains at `edc9bbbba12029a9f055d94d58c5a545bb2aaaba`, branch `codex/goal-issue-tracker-plugin`, without installed dependencies or an observed3100 listener. No shared running version is established or persistent service changed. Configured/installed plugin SDK1117 is distinct from a running host version.

Valid baseline `npm run verify`:49 files,360 tests passed,2 platform skips; contracts, typecheck,19 component hashes, supply-chain, build and package verification passed. An earlier attempt used a nonexistent external Kujo override and overlapped an ENOSPC host install; it was interrupted and is not counted as a valid baseline. Valid verification uses the packaged runtime resolver, not the stale `../kujo/target/release/kujo` lead in AGENTS.

Local target installation failed ENOSPC before startup; its owned prefix was removed. This is not a host compatibility result. The previous clean pushed run-tab repair worktree was removed to reclaim space; its commit remains. The global prefix and recovery backup were preserved. The live suite now runs in disposable Linux CI with official npm hosts, isolated HOME/state, disabled telemetry, no provider credentials and explicit local Docker fixtures. No package publication or production deployment occurs.

## Changes

- Exact SDK/shared dependency update1117→1207; no broad dependency/component upgrade.
- Explicit company connection activation for fresh disposable fixtures, migration-preservation assertion before any repair, and genuine agent missing/Off/Ask-first/allowed/restart checks.
- Wait for real process runs to become running before gateway tool calls; a202 response is not execution readiness.
- Reproducible PR/manual live-host CI: admission, connections, core, broad, accountability, events, migration/install, default/Classic/project UI, run-tab observation and full native Docker assurance. Only sanitized summaries are uploaded; owned state is removed after shutdown acknowledgement.
- Global-prefix verifier compatibility with current npm metadata, while preserving strict empty-tree and metadata validation.

## Verification results

Results pending final CI qualification. See committed sanitized ledger for final outcomes. No unavailable check is counted passed.

## Capability matrix

| Tool | Preconditions and expected side effects | Verification entry point | Target outcome |
|---|---|---|---|
|get-context|Readable project/issue workspace and bounded task; select files and retain scoped context manifest, without bulk content access.|production-core; integration.spec; workspace-authorization.spec|PENDING target live qualification|
|get-context-content|Existing scoped, fresh selection; return only admitted selected content; deny stale/foreign/traversal requests.|production-core; integration.spec; workspace-authorization.spec|PENDING target live qualification|
|review-changes|Canonical repository diff; native ChangeBucket/PatchBrief review, bounded redacted retained evidence, no repository edits.|production-core; plugin.spec|PENDING target live qualification|
|capture-failure|Explicit bounded supplied failure details/log; redact and retain CaseFile evidence, no command rerun.|production-core; history.spec|PENDING target live qualification|
|understand-repository|Canonical readable workspace; bounded Scout map and explicit partial scan metadata.|production-core; understand.spec|PENDING target live qualification|
|check-kujo-source|Selected Git-visible .kujo source within 64 KiB; native check/lint diagnostics, no project execution.|production-core; language.spec|PENDING target live qualification|
|preview-kujo-format|Same source admission; redacted proposed formatting, no source mutation.|production-core; language.spec|PENDING target live qualification|
|inspect-kujo-packages|Selected canonical Kennel manifest and adjacent lock; validate declared metadata, retain evidence, no install/fetch or dependency-path following.|production-core/packages; packages.spec|PENDING target live qualification|
|inspect-task-contract|Selected declared Spec contract; report criteria/checks as not-run unless separately observed.|production-core; spec-contracts.spec|PENDING target live qualification|
|inspect-architecture|Admitted Fence policy/workspace; native boundary findings, coverage and threshold evidence.|production-core; fence.spec; fence-snapshot.spec|PENDING target live qualification|
|inspect-artifact-drift|Admitted workspace; native Concord drift leads and coverage, no automatic repair.|production-core; concord.spec|PENDING target live qualification|
|inspect-release-readiness|Admitted workspace; native ShipCheck readiness metadata; does not execute tests/linters or publish.|production-core; shipcheck.spec|PENDING target live qualification|
|import-verification|Validated explicit imported claims, including RunLedger/Watchdog metadata; retained scoped evidence, no fabricated acceptance attestation.|production-core/accountability/assurance; verification.spec; runledger.spec|PENDING target live qualification|
|list-capabilities|Valid context/config; report 22 projections and actual readiness; readiness grants no execution permission.|production-core; abilities.spec|PENDING target live qualification|
|list-evidence|Authorized company/entity; scoped redacted retained history; no execution or cross-tenant lookup.|production-core/eval; history.spec|PENDING target live qualification|
|get-evidence|Authorized exact retained record; integrity/scope validation and redacted contents/export.|production-core/eval; history.spec|PENDING target live qualification|
|manage-evaluation|Explicit enable/profile, issue workspace, exact human-only confirmation; native Eval, results/cancel/recovery, retained plan/outcome.|production-eval; eval-public.spec; eval-host.spec|PENDING target live qualification|
|manage-kujo-execution|Explicit enable/profile, frozen admitted source and exact human approval; bounded native source/test run, attribution, stale denial and cancellation.|production-source; source-execution.spec|PENDING target live qualification|
|manage-kujo-starter|Explicit enable/profile, four canonical kinds and approved destination; no-overwrite creation, conflict preservation, idempotent recovery; never starts generated server.|production-starters; starter-creation.spec; starter-publication.spec|PENDING target live qualification|
|manage-kujo-workflow|Explicit enable/profile and owned 0700 private state folder; queued scheduled offline Dispatch, human checkpoints, receipts/restart/cancel.|production-workflows/core; dispatch-*.spec; workflows.spec|PENDING target live qualification|
|manage-project-knowledge|Explicit local file selection/private storage; native indexing and cited queries, freshness/delete and revision preservation.|production-knowledge/core; knowledge-*.spec|PENDING target live qualification|
|manage-kujo-assurance|Explicit enabled PackWrite/Lens/Muzzle/Workcell configuration and exact approval; scheduled native results, cleanup/cancel/recovery. Workcell additionally requires explicit local Docker endpoint and immutable existing image.|production-assurance; assurance-*.spec|PENDING target live qualification|

Additional supported surfaces requiring distinct coverage:
- doctor/detail and config validation; ready/disabled/missing runtime behavior; fixed bundled example and four starter previews.
- Default taskDetailView, Classic issue tab, project tab, read-only run tab when host mounts it; cross-company navigation and retained history export/compare/attachment/clear.
- Managed actions: Eval/source/starter/workflow/knowledge/assurance prepare/preview/start/status/list/cancel/recovery; exact approval, stale content and disabled cleanup semantics.
- Host jobs assurance-workflows and dispatch-workflows, each minute schedule; queued work, claim concurrency, cancellation and post-restart execution.
- kujo-acceptance status/approve/waive and issue.updated observer with observeHandoffs; required/advisory/human-approval policies; no implicit native status changes or execution.
- kujo-delegation:50-item pages over52-task fixture, membership/scope-bound cursor and retained ownership;100-most-recent-host-runs limitation.
- Namespace migrations/query/state, activity logs, issue documents/interactions, company/project/issue/workspace admission; native process-agent attribution and credential denial/revocation.
- Persistence, timeout/cancel/interrupted recovery/replay/duplicate/concurrent cases through public host APIs; canonical fixture integrity after restart.

Not exposed/claimed: ctx.skills reconciliation (manifest declaration only, no calls or environment driver), autonomous provider staffing, remote Workcell/Podman, browser credential reuse, live Watchdog routing. Native local Workcell requires existing explicit Docker endpoint/image; Lens requires matching browser. Process adapter is the documented deterministic host execution mode; provider-specific runner continuity is not independently claimed.

Changes since last full Nov25 live qualification requiring particular attention: rooted Git-visible context reads, bounded native artifact/child process collection, Windows process-tree cleanup, post-preparation assignment/approval revalidation, plus current runtime1.10.0/dependency refresh. Original unpublished local8c2e166 is not included in canonical baseline and remains untouched.


## Official release and workaround review

## Target and intervening stable release

- Baseline: **2026.1117.0**, published 2026-11-18T22:20:29Z.
- Intervening stable: **2026.1202.0**, published 2026-12-03T00:29:47Z. [Release/migration guide](https://github.com/paperclipai/paperclip/releases/tag/v2026.1202.0).
- Latest stable: **2026.1207.0**, published **2026-12-08T00:27:34Z** (release heading says December 7). Exact tree **89c6e38ad182962d6deb99f58580b822131316f2**. [Release/migration guide](https://github.com/paperclipai/paperclip/releases/tag/v2026.1207.0).
- Release API checked at execution; beta releases and unmerged PRs are not included capabilities.

## Material integration changes and required qualification

1. **Legacy plugin tools require an installed connection.** The 1202 release changes top-level manifest tools into an implicit plugin connector. Existing installations are recorded by migration0491 and converted to company-wide connections on worker start. Fresh plugin installations have no migration row and must follow normal activation. The internal gateway denies missing installation; the public legacy agent route returns404 `tool_not_found`; saved Off/Ask-first restrictions still apply. Exact1207 [`plugin-connector-legacy-access.ts`](https://github.com/paperclipai/paperclip/blob/v2026.1207.0/server/src/services/plugin-connector-legacy-access.ts) lines1–14,32–110 confirm migration-only preservation, idempotent retry, deferred disabled/down workers, and preserved operator restrictions. Target `plugin-connector-install-gate.test.ts:161` asserts the denial. **Required:** migrated agent access, fresh install activation, absent connection denial, denied/ask-first permissions, worker restart and no duplicate connection. Agent-authenticated legacy tool routes enforce the gateway; board calls bypass it, so board UI success alone is insufficient.
2. **Local-trusted process agents lose implicit board authority.** 1202 identifies agent process descendants and requires run credentials, including WebSockets. Authenticated host tests must still verify minted credentials. Exact1207 `server/src/adapters/process/execute.ts:47–72` ignores configured API keys, prioritizes runtime identity and uses `authToken`. It writes connection instructions to a mode0600 temporary file, clears inherited/configured instruction paths when absent, and removes the directory in `finally` (91–109). Bootstrap failures are now classified before process spawn; timeout/nonzero exit stay explicit. Required: real process agent positive/denied calls, identity env, timeout/cancel/cleanup and restart.
3. **Project execution environment API removed:** project storage becomes immutable after creation (`409 project_storage_locked`); project `environmentId` removed and legacy execution-workspace policy setting stripped. Runs use agent default→instance default→local. Do not conflate DB preservation with API compatibility. Inspect fixtures and migration configuration for these fields.
4. **Plugin API improvements:** 1207 fixes double-applied offset/limit in `issues.list`; exact host-services2131–2148 passes pagination once and returns zero limit as empty. Keep Kujo's root/membership cursor checks; this host fix is not equivalent to changing delegation pagination. Worker-unavailable bridge now reports `WORKER_UNAVAILABLE`; schemas refresh on plugin update. 1202 fixes first plugin configuration save. Verify actual action/error/config restart flows.
5. **New headless task API:**1207 adds claim leases, key/value label CAS, structured results, channels, batches, schedules and board events. Default task lists exclude channel-scoped tasks; explicit scope filtering is available. Agent-completed tasks with result-schema contracts can return422. Strict agent keys outside local-trusted reject name-only identity; agent keys gain expiry and board keys scope. These are available native capabilities, not automatic Kujo integrations. Existing board-task list/assignment/result flows need regression checks; no new feature claim without implementation.
6. **Other deployment changes:** assistant MCP is always on despite old `enablePublicMcp:false`; authenticated exposure still requires valid public URL and authorization. Custom MCP endpoints cannot borrow deployment OAuth client credentials (1207 `oauth_instance_client_endpoint_mismatch`). Agent gateway token creation returns metadata/pending-reveal, not raw token; person reveal is one-time. Agent budgets become board-only. Native agent status/PR completion/recovery behavior changed; provider adapters are outside Kujo's deterministic-process qualification. New native recovery does not replace plugin receipt reconciliation.
7. **Background/data lifecycle:** connected content deletion, task/company storage cleanup, reaction tables and new workload/scheduled task processing must be included in deployment backup/retention planning. 1207 cleanup waits on open runs/approvals for24hours. Shutdown now shares a bounded post-drain budget. Native cloud storage/recovery features do not establish local plugin restart correctness.

## Every previously documented workaround

| Item | Exact target evidence and disposition | Required test |
|---|---|---|
| Scoped exact-version installer | Loader1357–1367 resolves raw `packageName` after npm installation. [PR12745](https://github.com/paperclipai/paperclip/pull/12745) remains open/unmerged at execution. Retain separate `--version`. | Separate-version install positive and combined suffix negative. |
| Global prefix recovery | Loader87–91 still defaults to `os.homedir()/.paperclip/plugins`; PAPERCLIP_HOME alone insufficient. Retain isolated HOME. | Hash real prefix before/after and recover only task-owned changes. |
| Capability expansion upgrade | Loader1934–1948 still rejects added capabilities pending approval. Retain administrator-controlled non-purge reinstall. | Existing namespace/history/resource retention and restart. |
| Real minimum host | No evidence supports 0.0.0 fallback. Minimum1012 is local compatibility contract, not tested by1207. | Manifest and target install; do not label minimum live-tested. |
| RPC/long jobs | Worker-manager82 still30,000ms. Retain27,000ms local bound and durable job machinery. Connector tools' configurable1–60s deadlines do not remove legacy RPC default. | Timeout, cancellation, durable restart/replay. |
| Evidence namespace | Database31–43 still normalized slug+SHA256-derived suffix. Retain fixed Kujo namespace. | Migration/query/write and restart persistence. |
| Private entity guard | Host executionWorkspaces.get2063–2072 still checks company only. Issue reads separately apply privacy. Retain Kujo parent/project/workspace guard. | Private/foreign/stale entity negatives. |
| Run detail tab | Neither AgentDetail.tsx nor AgentDetail.production.tsx contains PluginSlotMount/usePluginSlots/detailTab; both still own run UI. New AgentDetailPage.tsx supports **agent** detailTab only, not run. Older fork repair is not official1207 capability. | Actual run-tab browser probe; scoped tool fallback. |
| Default issue UI | IssueDetail3374/3377 still forces chat in task-chat-shell mode. taskDetailView outlet remains8381–8387; detailTab discovery3954+ remains for Classic. Retain dual UI surfaces. | Default chat task view + Classic detail tab + project tab. |
| Preview/content bounds | No native replacement for local preview caps, snapshot checks or bounded private copy. | Native structured output, stale context and privacy tests. |
| Workflow retention/offline-provider/general-v2 recovery | No release evidence replaces Kujo receipts,20-parent Dispatch retention or declared provider limits. | Existing loss/replay/receipt tests; preserve explicit limits. |
| Delegation history/pagination | Host getIssueRunSummaries1293–1319 still global subtree newest100 rows. Keep100-run completeness caveat and cursor membership checks. Host subtree cost/atomicity is not bounded by UI page size. | >50children next/back, invalid cursor, private descendants. |
| Managed catalog distribution | Cloud-managed/catalog restriction remains separate from self-host npm.1207 calls old Settings Plugins section System plugins, catalog APIs unchanged. | Only claim demonstrated install path. |
| Managed skill storage | Managed-skill-service251 still reads current contents through skills.readFile; managedGet/Reconcile/Reset host RPCs2114–2128 remain. Do not restore version-file-body assumptions. | Reconcile/read/get/reset plus restart and storage backup. |

Source links for rows are exact-tag files: [loader](https://github.com/paperclipai/paperclip/blob/v2026.1207.0/server/src/services/plugin-loader.ts), [host services](https://github.com/paperclipai/paperclip/blob/v2026.1207.0/server/src/services/plugin-host-services.ts), [worker manager](https://github.com/paperclipai/paperclip/blob/v2026.1207.0/server/src/services/plugin-worker-manager.ts), [database](https://github.com/paperclipai/paperclip/blob/v2026.1207.0/server/src/services/plugin-database.ts), [agent wrapper](https://github.com/paperclipai/paperclip/blob/v2026.1207.0/ui/src/pages/AgentDetailPage.tsx), [issue UI](https://github.com/paperclipai/paperclip/blob/v2026.1207.0/ui/src/pages/IssueDetail.tsx).

## Migration and rollback requirements

Exact1207 journal contains **62 migrations0452–0513**, from `0452_secret_proposal_secret_cascade` through `0513_closed_wither`.1202 adds0452–0499;1207 adds0500–0513. No table drops announced.0466 project environment column drop/re-add0467 occurs in one transaction preserving values but requiring an exclusive lock.

**0465 requires preflight:** Better Auth1.7.2→1.7.16 changes uniqueness to `(provider_id,account_id)`. Exact SQL drops old issuer index, makes issuer nullable and creates unique provider/account index. Check duplicate pairs in disposable restored DB before migration; never print sensitive account payloads. Apply before starting new binaries. Concurrent indexes in many migrations and history backfills may be expensive; tiny fixture timing is not a production estimate.

0491 seeds legacy plugin access and transport constraints;0462 backfills lifecycle cursors;0473–84 add app/skill/task/question/run-storage support;0485/88 recovery controls;0490/0501/0503/0506 content-deletion records;0492–500 responsibilities and ownership;0504 agent setup;0511 task scope backfill;0512 headless channels/membership/schema/event/lease/key changes.0500 also makes existing responsibility-derived tasks private; exercise visibility after upgrade.

Rehearse1117→1207 on stopped disposable baseline backup with seeded config, plugin evidence, managed skills, connection access and process agent. Verify restart after target migration. New install alone does not prove upgrade compatibility. Preserve host/plugin binaries, DB, file/object storage, master key and configuration together. Rollback should stop target and restore matching pre-upgrade DB+storage with1117 binaries; do not run1117 against1207 schema or assume package downgrade restores data. Prior1117 skill-storage conversion constraints still apply to older rollback targets. Shared deployment remains a separate authorized action.

