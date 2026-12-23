# Compatibility sweep — 2026-12-23

Production promotion is blocked. No prior run is counted as a current pass, and no persistent deployment or package publication occurred. The company-resume fixture issue is resolved locally; the corrected full Linux CI run also passes all 12 connection checks.

## Baseline and target

Official stable target 2026.1221.0 was published 2026-12-22T17:37:02Z (release heading December 21), exact upstream commit f5ed6c430eaae358e0312eaaebfc5c9ea036c9d7. The previous candidate SDK/shared 1214 is advanced only to 1221; runtime 1.10.0 and 19 pinned components are unchanged. [Official release and upgrade guide](https://github.com/paperclipai/paperclip/releases/tag/v2026.1221.0).

Canonical remote main remains 5cc084cb2f77169f6463522b2e21044851abc981 with SDK1117/runtime 1.10.0. Original checkout /Users/robertdevore/2026/Kujolang/kujo-repos/paperclip remains tracked-clean local main 8c2e1664b36cc5dde0171405c5277f2b69a663db, ahead 1/behind 6 at baseline, configuring SDK 1117/runtime 1.8.1; installed package manifests are absent. Its unpublished user work is preserved. Origin is git@github.com:kujolang/paperclip.git. This isolated branch codex/paperclip-sweep-2026-12-23 starts from candidate 2735d6c. Existing maintenance PR 115 remains 9f7e781/unmerged at baseline. Public npm plugin 0.3.0 still declares SDK 1106/runtime 1.8.1; it is distinct from the unreleased source despite the shared package version.

Separate host fork /Users/robertdevore/2026/paperclip remains clean at edc9bbbba12029a9f055d94d58c5a545bb2aaaba on codex/goal-issue-tracker-plugin; no 3100 listener is observed. No running production host version is established. The existing fork run-outlet repair is historical and not a capability in the official target. Configuration/local-trusted behavior is distinct from authenticated disposable qualification.

README and applicable AGENTS.md were read. Before pin edits, repository conventions,19 component hashes,38 definitions/4 profiles/22 projections and verification contract passed. Independent prefix 5 contracts and 7 copy-only npm probes pass with original metadata unchanged (3 hashes, 13 quarantined manifests, 2 bin links); historical pre-probe byte restoration remains unverifiable. Local disk now has 13 GiB; Docker daemon is absent. GitHub CLI login is absent, but public API, GitHub connector and SSH alias pushes work. Connector Actions-write rerun attempt returns 403; no credentials or protection settings were changed. Strata API initially unavailable; documented CLI server restored loopback access and previous handoff retrieval, with no direct database access.

## Verification and changes

Updated exact SDK/shared pins and lockfile from 1214 to 1221, added the public company Emergency STOP fixture, and corrected the README compatibility-table report link. No broad dependency or component update occurred. Existing production guards and assertions remain intact.

Fresh local baseline and target `npm run verify` both pass: 50 test files, 363 passed and 2 platform-specific skips. Baseline duration 435.68 seconds; target 441.10 seconds. Both pass repository/ability/verification contracts, typecheck, 19 component checksums, 166 locked-package and 67 SBOM checks, build and package validation. The independent agent ran the baseline, prefix contracts and copy-only prefix probe, and separately reviewed the company-policy fixture. These local results do not substitute for live host qualification.

Draft [PR 124](https://github.com/kujolang/paperclip/pull/124) was created through the existing authenticated browser after the GitHub connector returned 403. Candidate source is `4cdd5991a1d02533ced95155a2b94846aa7e7341`; [initial full host run](https://github.com/kujolang/paperclip/actions/runs/51354166110) exercised all 18 packs. No credentials or GitHub protections were changed.

## Capability matrix

| Tool | Preconditions and expected side effects | Verification entry point | Target outcome |
|---|---|---|---|
|get-context|Readable project/issue workspace and bounded task; select files and retain scoped context manifest, without bulk content access.|production-core; integration.spec; workspace-authorization.spec| PASS public core native workflows and relevant local suite; detailed checks in the durable ledger. |
|get-context-content|Existing scoped, fresh selection; return only admitted selected content; deny stale/foreign/traversal requests.|production-core; integration.spec; workspace-authorization.spec| PASS public core native workflows and relevant local suite; detailed checks in the durable ledger. |
|review-changes|Canonical repository diff; native ChangeBucket/PatchBrief review, bounded redacted retained evidence, no repository edits.|production-core; plugin.spec| PASS public core native workflows and relevant local suite; detailed checks in the durable ledger. |
|capture-failure|Explicit bounded supplied failure details/log; redact and retain CaseFile evidence, no command rerun.|production-core; history.spec| PASS public core native workflows and relevant local suite; detailed checks in the durable ledger. |
|understand-repository|Canonical readable workspace; bounded Scout map and explicit partial scan metadata.|production-core; understand.spec| PASS public core native workflows and relevant local suite; detailed checks in the durable ledger. |
|check-kujo-source|Selected Git-visible .kujo source within 64 KiB; native check/lint diagnostics, no project execution.|production-core; language.spec| PASS public core native workflows and relevant local suite; detailed checks in the durable ledger. |
|preview-kujo-format|Same source admission; redacted proposed formatting, no source mutation.|production-core; language.spec| PASS public core native workflows and relevant local suite; detailed checks in the durable ledger. |
|inspect-kujo-packages|Selected canonical Kennel manifest and adjacent lock; validate declared metadata, retain evidence, no install/fetch or dependency-path following.|production-core/packages; packages.spec| PASS public core native workflows and relevant local suite; detailed checks in the durable ledger. |
|inspect-task-contract|Selected declared Spec contract; report criteria/checks as not-run unless separately observed.|production-core; spec-contracts.spec| PASS public core native workflows and relevant local suite; detailed checks in the durable ledger. |
|inspect-architecture|Admitted Fence policy/workspace; native boundary findings, coverage and threshold evidence.|production-core; fence.spec; fence-snapshot.spec| PASS public core native workflows and relevant local suite; detailed checks in the durable ledger. |
|inspect-artifact-drift|Admitted workspace; native Concord drift leads and coverage, no automatic repair.|production-core; concord.spec| PASS public core native workflows and relevant local suite; detailed checks in the durable ledger. |
|inspect-release-readiness|Admitted workspace; native ShipCheck readiness metadata; does not execute tests/linters or publish.|production-core; shipcheck.spec| PASS public core native workflows and relevant local suite; detailed checks in the durable ledger. |
|import-verification|Validated explicit imported claims, including RunLedger/Watchdog metadata; retained scoped evidence, no fabricated acceptance attestation.|production-core/accountability/assurance; verification.spec; runledger.spec| PASS core/accountability imports; assurance-related metadata additionally exercised in quiescent diagnostic. |
|list-capabilities|Valid context/config; report 22 projections and actual readiness; readiness grants no execution permission.|production-core; abilities.spec| PASS public core native workflows and relevant local suite; detailed checks in the durable ledger. |
|list-evidence|Authorized company/entity; issue scope requires assigned project-backed issue; run scope supports projectless context. Scoped redacted history; no execution or cross-tenant lookup.|production-core/eval; history.spec| PASS core/broad and eight completed connection outcomes, including supported projectless run scope. |
|get-evidence|Authorized exact retained record; integrity/scope validation and redacted contents/export.|production-core/eval; history.spec| PASS scoped core and broad retained evidence, redaction/integrity and restart. |
|manage-evaluation|Explicit enable/profile, issue workspace, exact human-only confirmation; native Eval, results/cancel/recovery, retained plan/outcome.|production-eval; eval-public.spec; eval-host.spec| PASS native Eval, exact approval, failed checks, replay/disabled recovery and agent route (broad checks 2–11). |
|manage-kujo-execution|Explicit enable/profile, frozen admitted source and exact human approval; bounded native source/test run, attribution, stale denial and cancellation.|production-source; source-execution.spec| PASS frozen source/test execution, stale approval, native receipts, restart, agent approval (broad checks 16–20). |
|manage-kujo-starter|Explicit enable/profile, four canonical kinds and approved destination; no-overwrite creation, conflict preservation, idempotent recovery; never starts generated server.|production-starters; starter-creation.spec; starter-publication.spec| PASS all four no-overwrite starters, conflict/idempotency, restart and assigned-agent execution (broad checks 21–24). |
|manage-kujo-workflow|Explicit enable/profile and owned 0700 private state folder; queued scheduled offline Dispatch, human checkpoints, receipts/restart/cancel.|production-workflows/core; dispatch-*.spec; workflows.spec| FAIL normal scheduled completion under concurrent polling; PASS inspect/list/approval/persistence and isolated real-cron diagnostic. Production background compatibility remains blocked. |
|manage-project-knowledge|Explicit local file selection/private storage; native indexing and cited queries, freshness/delete and revision preservation.|production-knowledge/core; knowledge-*.spec| PASS actual ingest/query/freshness/delete, retained revisions and scope negatives (core/knowledge). |
|manage-kujo-assurance|Explicit enabled PackWrite/Lens/Muzzle/Workcell configuration and exact approval; scheduled native results, cleanup/cancel/recovery. Workcell additionally requires explicit local Docker endpoint and immutable existing image.|production-assurance; assurance-*.spec| FAIL ordinary concurrent job execution. PASS six native outcomes and four-agent journey only in quiescent diagnostic; not production qualification. |

Additional supported surfaces requiring distinct coverage:
- doctor/detail and config validation; ready/disabled/missing runtime behavior; fixed bundled example and four starter previews.
- Default taskDetailView, Classic issue tab, project tab, read-only run tab when host mounts it; cross-company navigation and retained history export/compare/attachment/clear.
- Managed actions: Eval/source/starter/workflow/knowledge/assurance prepare/preview/start/status/list/cancel/recovery; exact approval, stale content and disabled cleanup semantics.
- Host jobs assurance-workflows and dispatch-workflows, each minute schedule; queued work, claim concurrency, cancellation and post-restart execution.
- kujo-acceptance status/approve/waive and issue.updated observer with observeHandoffs; required/advisory/human-approval policies; no implicit native status changes or execution.
- kujo-delegation:50-item pages over52-task fixture, membership/scope-bound cursor and retained ownership;100-most-recent-host-runs limitation.
- Namespace migrations/query/state, activity logs, issue documents/interactions, company/project/issue/workspace admission; native process-agent attribution and credential denial/revocation.
- Persistence, timeout/cancel/interrupted recovery/replay/duplicate/concurrent cases through public host APIs; canonical fixture integrity after restart.

| Additional surface | Entry point / prerequisite / expected effect | Observed outcome |
|---|---|---|
| Installation, configuration, runtime, restart | install/core/admission; isolated authenticated host and pinned runtime; retain identities/settings/evidence after restart | PASS authenticated core/install/restart and package checks; persistent local-trusted deployment not certified. |
| Authentication and permissions | connections/core/admission; assigned real process agent and company connection; reject missing/Off/foreign/forged/revoked authority, require human approval | PASS core/admission negatives and all eight connection outcomes before new STOP stage; key expiry 200→401. Company resume passes both corrected local runs below; corrected full Linux CI also passes. |
| Agent execution and receipts | broad/admission; checked-out running process adapter and exact approval; retain native pass/fail/structured outputs, no replay | PASS broad native Eval/source/starter and admitted process execution; scheduled work remains blocked. |
| Context/history/private entities | core/broad; canonical authorized workspace and retained record; bounded two-stage reads, export/compare/attach/clear, reject stale/private/foreign inputs | PASS core/broad scoped selection, redaction, stale/private/foreign denials, export/compare/attach/clear. |
| Cancellation, timeout, interrupted recovery | admission/broad; owned subprocess and public requests; stop child, immutable cancellation, uncertain lost outcome | PASS direct cancellation, crash/restart/no replay in admission; scheduled recovery fails downstream. Local timeout tests pass. |
| Duplicates/concurrency/admission limits | admission and unit suite; duplicate card/start and concurrent cancellation; no replay, bounded20 requests/two running | PASS duplicate preparation, replay and concurrent cancellation; target two-running-owner check occurs after failed queue stage and is BLOCKED. Matched baseline and local tests pass. |
| Jobs/polling/scheduled unattended run | admission/broad/assurance and CI wrapper; enabled jobs, no provider effects; durable pickup/completion | FAIL target overlap, queued admission, ordinary Dispatch and assurance; matched 1117 controls pass. Quiescent scheduled diagnostics are not production passes. |
| Events/acceptance observer | events; observeHandoffs and issue.updated; retain deduplicated incomplete/changed evidence without native status mutation or execution | PASS events pack, including deduplication and non-mutation. |
| Accountability/delegation | accountability and local accountability suites; actual four-agent hierarchy, retained RunLedger imports and scoped cursor | PASS accountability; four host-token agents and 52-item 50/2 pagination pass in quiescent assurance diagnostic. |
| UI | ui/run-tab; actual authenticated browser; default task/Classic/project display and navigation isolation | PASS default task, Classic issue, project and company isolation; BLOCKED released run-detail outlet. Separate fixture browser suite: 64 passed. |
| Docker/Lens/team assurance | assurance; explicit immutable local Docker image, pinned browser and RunLedger fixture; execute native checks/cleanup with independent agent evidence | PASS native Workcell, Lens fail/corrected pass, Muzzle, PackWrite and team diagnostic; FAIL ordinary concurrency qualification. |
| Health/logs/diagnostics/cleanup | every pack; actual package hash/health version, scheduler public records, whitelisted errors; stop host/remove only owned fixtures | PASS actual host/version evidence, whitelisted diagnostics; all 18 hosts stopped, zero rescues/timeouts and owned CI resources cleaned. |
| Existing data/config | install; stopped baseline backup, legacy connection before fixture repair; preserve identity/login/evidence and second restart | PASS stopped disposable 1117→1221 migration, legacy connection before repair, identities/login/evidence and another restart. Shared production/provider state not certified. |



## Fresh upstream review — December 23

Static review only; no live passes claimed. Full official 1221 release notes read. Latest stable **2026.1221.0**, published **2026-12-22T17:37:02Z**, exact commit **f5ed6c430eaae358e0312eaaebfc5c9ea036c9d7**. Release heading says December 21. Fresh releases API has 1214 immediately before 1221; no intervening stable. [Release/upgrade guide](https://github.com/paperclipai/paperclip/releases/tag/v2026.1221.0).

## Workaround reassessment

Fresh exact-tag 1221 source compared directly against official 1214 (not recalled caches). Loader, database, scheduler, managed-skills, legacy-connector migration and process adapter are byte-identical. Host-services changes only two error descriptions from board user to user. Worker-manager adds closed refusal-data serialization, not a scope fix. Exact-tag source links below reproduce the inspection; local comparison files remain outside the committed report.

| Item | Current evidence / disposition |
|---|---|
| Background-job scope | worker-manager line 2944 still unconditionally rejects invalidInvocationScope;2861/2879 active-invocation rejection unchanged; deriveInvocationScope still lacks runJob identity; scheduler unchanged. FAIL: matched overlap leaves a pending receipt and one RPC -32005 INVOCATION_SCOPE_DENIED; 1117 overlap and target quiescent control pass. No synthetic authority or guard removal. |
| Run-detail outlet | AgentDetail.tsx and AgentDetail.production.tsx have no PluginSlotMount/usePluginSlots/detailTab. AgentDetailPage unchanged agent-only lines 26/41. BLOCKED: actual target browser sees no Kujo run tab; default/Classic/project checks pass. |
| Scoped exact-version install | Loader unchanged raw package path; PR12745 freshly open/unmerged. Retain separate --version. PASS actual CLI negative name@version and positive separate-version checks. |
| Global prefix | Loader unchanged os.homedir/.paperclip/plugins default. Keep isolated HOME and read-only copy/inventory recovery probe. PASS fresh five contracts and seven copy-only probes; original unchanged. |
| Capability expansion | Loader unchanged additional-capability approval gate. Keep administrator non-purge reinstall. PASS admission preservation of identity, approval and receipt. |
| Minimum host | No release evidence replaces 1012 contract or justifies 0.0 fallback. BLOCKED minimum-host certification: latest and 1117 controls do not certify 1012; an isolated 1012 host is needed. |
| RPC/long jobs |30-second manager default unchanged. Retain 27-second local bound, durable receipts and no ambiguous replay. |
| Scalar SQL | Database interpolation unchanged. Keep scalar IN parameters. |
| Namespace | Database slug/hash derivation unchanged. Keep fixed namespace; PASS actual migrations, retained evidence and restart. |
| Private entity guard | Host-services company-only workspace lookup unchanged at lines 2063–2072. Keep plugin parent/project/private authorization. PASS public core privacy negatives. |
| Default issue UI | IssueDetail line 3373 forces chat;3976 Classic detailTab;8514 taskDetailView. Keep dual surfaces. PASS current default and Classic UI regressions. |
| Preview/content limits | No native replacement announced or in plugin host changes. Keep bounded copies, snapshots and stale-input denial. |
| Workflow retention/offline-provider/general-v2 recovery | Native recovery changes do not replace local 20-parent retention, receipts or declared provider constraints. Keep and test. |
| Delegation history/pagination | Host-services line 1319 still newest 100 summary cap. Keep cursor/membership protections and completeness caveat despite board performance improvements. PASS 52-task pagination and changed-membership denial in diagnostic assurance. |
| Managed catalog distribution | Loader policy unchanged. New catalog connectors do not authorize arbitrary cloud npm distribution. PASS self-host installation only; managed cloud distribution is N/A for this sweep. |
| Managed skill storage | Managed-skill service unchanged. Keep readFile-based storage assumptions; integration declaration-only, no execution driver. N/A runtime skill execution. |

All source links use [exact 1221 tree](https://github.com/paperclipai/paperclip/tree/v2026.1221.0), paths server/src/services/plugin-{worker-manager,loader,host-services,database,job-scheduler,managed-skills,connector-legacy-access}.ts and ui/src/pages/{AgentDetail,AgentDetail.production,AgentDetailPage,IssueDetail}.tsx. [PR12745](https://github.com/paperclipai/paperclip/pull/12745).

## New compatibility requirements

Company execution guardrails now include attempted-run rolling budgets, persistent Emergency STOP and subscription-only billing. Existing companies default allow_paid/not stopped, but operator configured policies can refuse admission, prevent retries and cancel work. Verify fixture startup/assignment/cancel/restart against allowed defaults; classify explicit refusals rather than silently retrying or weakening policy. Stopped-company recovery is disabled and startup cancellation releases leases. These changes do not repair plugin background invocation scope.

Worker host RPC failures now include hostCallRefusalErrorData(err), a closed reason classification, while retaining existing RPC guard. This can support structured diagnostics; do not treat it as changed authorization. Permissions/membership reads gain a default 5000 ms cache controlled by PAPERCLIP_MEMBERSHIP_READ_CACHE_TTL_MS (0 disables). Recheck permission/revocation outcomes rather than assuming instant visibility from configuration writes. No mandatory new Kujo variable.

Labels combine tags and key/value labels; old REST label API and labelId filters remain, valued label wins on colliding key. Question cards accept Other/text/screenshots by default unless constrained: rerun exact approval/decision and UI tests without weakening argument validation. Logout/account changes clear browser drafts/files/page memory; keep company/account navigation coverage. Multipart failures now 400. Migration deadlocks retry; idempotent reads retry socket connect failures. None authorizes retrying native commands with uncertain outcomes.

Record Databases are new upstream REST/CLI/Runner features, with web UI experimental; Cases pages/enableCases removed but tables retained. Neither becomes a Kujo supported capability without implementation. Provider model upgrades, native connector additions, Slack/Slackbot split, voice leaving Experimental, custom OAuth callback paste, local AI endpoint policy and GitHub bot changes are deployment considerations/outbound N/A for deterministic local Kujo fixtures. Do not execute external calls or claim provider compatibility. Optional Tailscale MTU 576–1500 only affects that deployment.

## Migration and rollback

Fresh journal ends 0532_freezing_gertrude_yorkes. Twelve migrations 0521–0532 after 1214; exact SQL fetched. Five index-only migrations 0521/0522/0524/0531/0532 use CONCURRENTLY. 0523 adds MCP OAuth mirror state,0525 label key/value,0526 backfills connection OAuth token secret purpose,0527 Record Databases tables,0528 voice allowlist default enabled/empty,0529 budget_run_attempts plus company stop fields and allow_paid billing,0530 encrypted OAuth client setup state. No dropped table/column announced. OAuth-purpose backfill preserves separation from agent secret bindings; test representative configuration without exposing credentials.

From retained 1117 baseline total 81 migrations0452–0532; from 1207 total 19, from 1214 twelve. Earlier BetterAuth 0465 duplicate-account preflight,0466/0467 lock and preserved values,0491 legacy connection conversion,0500 privacy and0511 scope backfills remain required. Rehearse actual stopped backup→1221 with evidence/configuration/connection restrictions and restart; fresh install is insufficient. Production history size can make concurrent indexes slow. Use supported migration runner. Rollback stops target and restores matching baseline database+file/object storage+keys/configuration+binaries; do not run old binaries against new schema based solely on additive changes.


## Host operations and execution modes

Inventory derives from src/worker.ts, manifest.ts and typed PluginContext calls throughout src. Preconditions are an activated, correctly scoped plugin and admitted company/entity; each call additionally enforces the capability and local privacy/configuration rules.

| Paperclip operations | Expected effects and fresh verification pack | Outcome |
|---|---|---|
| tools.register, actions.register, data.register, config.get | Register22tools and board data/actions; validate disabled/enabled configuration and catalog; core/admission/connections | PASS referenced public host checks; see ledger. |
| projects.get, getPrimaryWorkspace, getWorkspaceForIssue; issues.get; localFolders.status | Canonical authorized workspace, parent/privacy/company checks; core/broad/knowledge | PASS referenced public host checks; see ledger. |
| state.get/set/delete; db.namespace/query/execute | Scoped bounded history, migration, durable execution claims and deletion; core/install/knowledge/job-scope/assurance | PASS core/install persistence and migration; FAIL state access from overlapping background invocation. |
| issues.requestConfirmation, listInteractions | Exact human approval and revocation, stale/foreign denial; broad/assurance | PASS broad exact approvals; assurance diagnostic also passes. |
| issues.documents.upsert | Explicit retained evidence attachment; core/broad | PASS referenced public host checks; see ledger. |
| issues.summaries.getOrchestration | Scope-bound delegation and cursor pagination; accountability/assurance; newest100-run caveat remains | PASS referenced public host checks; see ledger. Orchestration assurance is quiescent diagnostic only. |
| events.on(issue.updated) | Deduplicated acceptance observation without autonomous status mutation; events | PASS referenced public host checks; see ledger. |
| jobs.register | dispatch-workflows and assurance-workflows minute schedules; pickup, receipts, recovery, concurrency; admission/job-scope/workflows/assurance | FAIL ordinary scheduled/concurrent execution; matched baseline and quiescent diagnostics pass. |
| activity.log; logger.info/warn | Sanitized activity/operational diagnostics; core/events/negative fixtures | PASS referenced public host checks; see ledger. |


Supported modes remain local pinned Kujo child processes and genuine Paperclip process agents. Workcell requires an explicit local Docker endpoint and immutable image; Lens requires its matching browser. Managed skills are declaration-only. Provider adapters, remote Workcell/Podman, live Watchdog routing and browser credential reuse are not claimed. Authenticated fixtures do not certify local-trusted deployment behavior or 48-hour process-token expiry.

## Reproducible checks and rollback

```sh
npm ci --ignore-scripts
npm run verify
npm run test:ui
python3 scripts/acceptance/test-prefix-recovery.py
node scripts/acceptance/ci-host.mjs
```

Use the candidate branch’s Paperclip live host qualification workflow for disposable Linux hosts. An empty packs selection runs the full matrix; subsets and quiescent diagnostics cannot qualify complete production compatibility. Host versions derive from the exact SDK pin, with the preserved 1117 migration baseline. CI isolates HOME, package prefixes and state, uses fixture identities, and stops hosts before deleting owned resources. The copy-only prefix verifier takes --prefix and --backup; never run npm repair against the real prefix.

Before persistent deployment, preserve a stopped, restorable copy of database, file/object storage, configuration, master key and matching host/plugin binaries. Rehearse all 81 migrations from 1117 against that copy, including the 0465 duplicate-account preflight. To roll back, stop the target and restore the matching baseline data, storage, configuration and binaries together. Package downgrade alone does not reverse migrations or changed data. No production or shared service is changed by this candidate.

## New company-policy fixture

The company execution policy pack exercises an owned process run, Emergency STOP cancellation and stop proof, admission refusal, persistence across restart, and explicit resume with a fresh run. Two corrected local runs pass all 12 connection checks; corrected full Linux CI also passes all 12 connection checks. This checks native process admission and cancellation; it does not claim that company STOP cancels global plugin jobs or board actions. Agent-key expiry remains checked directly on each authenticated request and does not require waiting for the membership cache.

Official source: [company routes](https://github.com/paperclipai/paperclip/blob/v2026.1221.0/server/src/routes/companies.ts), [stop service](https://github.com/paperclipai/paperclip/blob/v2026.1221.0/server/src/services/company-emergency-stop.ts), [wake queue](https://github.com/paperclipai/paperclip/blob/v2026.1221.0/server/src/services/heartbeat/queue.ts), [authentication](https://github.com/paperclipai/paperclip/blob/v2026.1221.0/server/src/middleware/auth.ts), and [migration journal](https://github.com/paperclipai/paperclip/blob/v2026.1221.0/packages/db/src/migrations/meta/_journal.json).

## Board data and action entry points

Derived from `src/worker.ts` registrations and the six feature bridges, acceptance and delegation sources. These names are public board entry points in addition to the 22 agent tools; similarly named tools do not substitute for exercising the board interface. Outcomes distinguish direct public operations from failed concurrent scheduling and diagnostic-only execution.

| Exact entry points | Preconditions, expected effect and verification pack | Outcome |
|---|---|---|
| Data: `doctor`, `detail` | Doctor accepts optional company configuration; detail requires company/entity identity and readable project/issue where applicable. Return runtime/configuration readiness and bounded entity evidence. [Core](../scripts/acceptance/production-core.mjs), [UI](../scripts/acceptance/production-ui.mjs). | PASS referenced public board workflows and relevant local suite; see ledger. |
| Actions: `inspect-release-readiness`, `inspect-artifact-drift`, `inspect-architecture`, `inspect-kujo-packages`, `inspect-task-contract`, `understand-repository` | Enabled feature and admitted canonical workspace; native inspection with retained scoped evidence, no project execution. [Core](../scripts/acceptance/production-core.mjs). | PASS referenced public board workflows and relevant local suite; see ledger. |
| Actions: `check-kujo-source`, `preview-kujo-format` | Admitted Git-visible source and bounded inputs; diagnostics or formatting preview without source writes. [Core](../scripts/acceptance/production-core.mjs). | PASS referenced public board workflows and relevant local suite; see ledger. |
| Actions: `generate-review`, `generate-context`, `capture-failure`, `import-verification` | Valid company/entity, enabled feature and validated bounded input; retain redacted review/context/failure/imported claims without treating imported claims as native verification. [Core](../scripts/acceptance/production-core.mjs), [accountability](../scripts/acceptance/production-accountability.mjs). | PASS referenced public board workflows and relevant local suite; see ledger. |
| Actions: `preview-starter`, `run-example` | Valid admitted entity/configuration; preview bundled starter or execute the fixed bundled example, without starting a generated server. [Core](../scripts/acceptance/production-core.mjs). | PASS broad starter previews and install fixed bundled example. |
| Actions: `inspect-evidence`, `export-evidence`, `compare-evidence`, `attach-evidence` | Retained enabled evidence in the same scope; inspect freshness, export or compare. Attachment additionally requires an authenticated human in the company and an issue target; writes an issue document and audit entry. [Core](../scripts/acceptance/production-core.mjs), [Eval](../scripts/acceptance/production-eval.mjs). | PASS broad retained history operations and isolation. |
| Action: `clear-artifacts` | Readable project/issue target; clear scoped artifacts and record activity. [Core](../scripts/acceptance/production-core.mjs). | PASS broad retained history operations and isolation. |
| Actions: `manage-evaluation`, `manage-kujo-execution`, `manage-kujo-starter` | Each exposes `inspect`, `prepare`, `start`, `status`, `cancel`, `list`. Require admitted issue/workspace, enabled profile, exact preparation/approval and current assignment. Native execution or no-overwrite starter creation produces durable scoped receipts; list also reconciles recovery/history. [Eval](../scripts/acceptance/production-eval.mjs), [source](../scripts/acceptance/production-source.mjs), [starters](../scripts/acceptance/production-starters.mjs). | PASS referenced public board workflows and relevant local suite; see ledger. |
| Action: `manage-kujo-workflow` | `inspect`, `prepare`, `start`, `status`, `cancel`, `observe`, `list`, `decide`. Requires enabled workflow/private storage and exact confirmation; durable scheduled Dispatch with human checkpoint decisions. [Workflows](../scripts/acceptance/production-workflows.mjs). | FAIL normal scheduled completion under concurrent polling; PASS inspect/list/approval/persistence and isolated real-cron diagnostic. Production background compatibility remains blocked. |
| Action: `manage-kujo-assurance` | `discover`, `inspect`, `prepare`, `start`, `status`, `cancel`, `recover`, `list`. Requires enabled admitted assurance selection and exact approval; native scheduled results. Recovery is human-only and limited to owned resources. Docker/Lens have additional local prerequisites. [Assurance](../scripts/acceptance/production-assurance.mjs). | FAIL ordinary concurrent job execution. PASS six native outcomes and four-agent journey only in quiescent diagnostic; not production qualification. |
| Action: `manage-project-knowledge` | `discover`, `status`, `list`, `ingest`, `query`, `freshness`, `delete`. Admitted project/issue and explicit selected files/revision; retain local index, return cited results, preserve stale/replacement constraints and scoped deletion. [Knowledge](../scripts/acceptance/production-knowledge.mjs). | PASS referenced public board workflows and relevant local suite; see ledger. |
| Action: `kujo-acceptance` | `status`, `approve`, `waive`; authenticated company human and readable issue. Validate current native evidence; explicit approval/waiver records local acceptance without implicitly changing native issue status. [Accountability](../scripts/acceptance/production-accountability.mjs), [assurance](../scripts/acceptance/production-assurance.mjs). | PASS accountability and full quiescent assurance diagnostic; scheduled concurrency remains blocked. |
| Action: `kujo-delegation` | Readable root issue and authenticated company human; optional validated cursor, no operation selector. Return scoped 50-item evidence pages with membership-bound cursor and native attribution, retaining the host 100-run caveat. [Accountability](../scripts/acceptance/production-accountability.mjs), [assurance](../scripts/acceptance/production-assurance.mjs). | PASS accountability and full quiescent assurance diagnostic; scheduled concurrency remains blocked. |

## Cumulative release requirements from the retained baseline

Fresh official release bodies were retrieved and reviewed during this sweep. The configured baseline remains 1117; the previous unpromoted candidate was 1214. Publication timestamps, distinct from release-heading dates:

| Release | Published UTC | Role |
|---|---|---|
| [2026.1117.0](https://github.com/paperclipai/paperclip/releases/tag/v2026.1117.0) | 2026-11-18T22:20:29Z | Retained configured baseline |
| [2026.1202.0](https://github.com/paperclipai/paperclip/releases/tag/v2026.1202.0) | 2026-12-03T00:29:47Z | Intervening stable; migrations 0452–0499 |
| [2026.1207.0](https://github.com/paperclipai/paperclip/releases/tag/v2026.1207.0) | 2026-12-08T00:27:34Z | Intervening stable; migrations 0500–0513 |
| [2026.1214.0](https://github.com/paperclipai/paperclip/releases/tag/v2026.1214.0) | 2026-12-14T21:50:31Z | Previous candidate; migrations 0514–0520 |
| [2026.1221.0](https://github.com/paperclipai/paperclip/releases/tag/v2026.1221.0) | 2026-12-22T17:37:02Z | Current target; migrations 0521–0532 |

**1202:** Legacy plugin tools require an installed company connection. Migration 0491 records existing access for conversion at worker startup; fresh installs require activation. Existing Off/Ask-first restrictions must survive. Local-trusted agent descendants now need run credentials, including for live events; platforms without process inspection retain upstream's earlier behavior and warn. Authenticated fixtures do not verify those platform exceptions. Projects lose API environmentId and reject storage changes with409 project_storage_locked; execution placement follows agent, then instance, then local defaults. Per-agent interaction restrictions can deny assignment/editing despite broader grants, and require consistently updated servers. Agent budget changes become board-only. Preserve Kujo assignment, exact approval, private workspace, cancellation and duplicate guards despite expanded native recovery. Retry may wait five seconds and refuse; native recovery does not justify replaying an uncertain Kujo command.

**1207:** Strict agent-key identity and key expiry accompany headless channels/leases/result schemas. Default task lists exclude channel scope; an agent completing a result-schema task without matching structured content gets422. These upstream APIs do not become new Kujo operations automatically. The SDK issues.list double-pagination fix, document update/restore body, WORKER_UNAVAILABLE classification and schema refresh affect existing public integration checks. Task/company deletion can defer connected-content cleanup for active work, and migration0500 changes responsibility-derived tasks to private even when the feature is off. Rehearse visibility and retained data; a successful small fixture does not certify every existing deployment volume.

**1214:** Gateway errors no longer expose unexpected internal exception text. Context validation rejects a supplied project when the issue has no project, as well as mismatched projects; Kujo's public negative fixtures must retain exact denials and use run evidence for the legitimate projectless positive case. Generic gateway recording rejects invalid identity contexts before invocation persistence; deleted-content replay protection and executionRunId bookkeeping are upstream behavior, not additional integration-owned claims. Plugin child-task issue.created delivery and side-panel close notifications are available, but Kujo's observer remains issue.updated. Default task/Classic/project UI checks remain necessary; these changes do not add the missing run outlet. Company run-list offset handling and competing-assignee validation affect task/run lifecycle checks. Removed connections are recreated rather than revived, so fixture activation must preserve operator restrictions and avoid duplicate installations.

**Deployment-only requirements, not tested configuration migrations:** enablePublicMcp:false is ignored from1202; operators needing that endpoint disabled must review their authorized reverse-proxy policy.1207 similarly retires false AWS connector/GitHub review-bot flags. Delegated gateway-token creation returns pendingReveal metadata, with person-only one-time reveal; custom MCP endpoints cannot use deployment-wide OAuth clients and need connection-specific clients. Kujo's local no-sign-in connector does not exercise these OAuth flows. Retain telemetry opt-outs. Optional database connection limits, reattach cap and server-metrics settings need deployment review; an invalid PAPERCLIP_SERVER_METRICS value can prevent startup. No mandatory new Kujo environment variable is announced.

Provider-specific harness pins, ACPX_AUTH_* removal, retired native MCP environment tokens, Claude native cron denial, remote warm-sandbox costs, Google OAuth/client restrictions, cloud storage conversion, external connectors and voice are outside this deterministic process-adapter qualification. No provider compatibility, remote-resource execution or consequential outbound flow is claimed. Likewise, app widgets, managed app skills, native MCP Tasks, headless channels and Record Databases require implementation and separate qualification before becoming supported Kujo features.

The cumulative migration count is 81, not only the 12 since the last candidate. Keep the0465 BetterAuth duplicate provider/account preflight,0466/0467 project lock/value-preservation requirement,0491 access conversion,0500 privacy conversion and0511 scope backfill in the deployment rehearsal. Concurrent indexes need the supported runner and realistic time allowances. This release review changes no verification outcome recorded elsewhere in this report.

## Released-host results and independent verification

The independent verifier checked the artifact ZIP SHA-256 `43dc3a564a65d686a383576b8273922c91afa4e86b7ec1fde1e02c202aa0bd3f`, artifact 17671764645, and the tested merge commit `97c4b853baa47b071c0af5c9c6f79981678ec1e6` against base `5cc084c` and candidate `4cdd599`. Actual authenticated host health reported 1221; installed server entry SHA-256 is `9098af7454930d364346f4a448d2f4ec54cd44a436628d2500933436f440d5ba`. [Durable sanitized ledger](verification/paperclip-2026-12-23.json) preserves checks, failures, package/native versions and source hashes beyond the temporary artifact expiry.

Full 18-pack run: **12 PASS, 5 FAIL, 1 BLOCKED**. The connection failure is the newly added resume-readiness assertion, after all eight existing connection outcomes passed. Four other failures and the missing run tab match the retained blockers; matched 1117 controls pass.

| Pack | Outcome | Completed checks |
|---|---|---|
| job-scope | FAILED | 3 |
| baseline-job-scope | PASSED | 4 |
| admission | FAILED | 15 |
| baseline-admission | PASSED | 18 |
| baseline-workflows | PASSED | 7 |
| baseline-assurance | PASSED | 12 |
| core | PASSED | 7 |
| broad | FAILED | 27 |
| knowledge | PASSED | 4 |
| accountability | PASSED | 2 |
| events | PASSED | 4 |
| connections | FAILED | 9 |
| install | PASSED | 6 |
| ui | PASSED | 5 |
| run-tab | BLOCKED | 5 |
| assurance | FAILED | 2 |
| assurance-quiescent | PASSED | 12 |
| workflows-quiescent | PASSED | 7 |

Every pack stopped its owned host. No pack timed out or needed a container rescue; owned host fixtures and image tags were cleaned. The immutable container image was `sha256:6829467b9c16a1c6e24da47133fdfd63f0a297a39d39e3d642c3454b2d03ceb2`. Quiescent assurance passed six native outcomes, four real process agents using host-issued run credentials, and 52-task pagination; quiescent Dispatch passed actual scheduled execution and human-checkpoint recovery. Neither changes the FAIL for normal concurrent background execution.

Standard target CI: Linux x64/ARM and Intel macOS each passed 363 tests with 2 platform skips; Windows passed 337 with 28 skips; browser UI passed 64. All four SDK jobs and both security workflows/checks passed. Required macOS ARM job `158657229481` did not execute: GitHub reported hosted-runner acquisition failure and capacity constraints, then cancelled it at 14:33:50Z. Required checks are therefore not all green. The legacy job name `macos-14` selects the actual `macos-15` ARM runner; compatibility labels `24.11.0`/`24.x` both execute patched Node 24.22.1, and `minimum` means the locked SDK rather than minimum supported host. No assertion or required check was removed.

## Company-resume fixture resolution and rerun boundary

The initial 18-pack CI results above remain the initial results. The connections failure was reproduced locally on the official1221 package: STOP cancelled the owned process, returned zero-work proof, survived restart and rejected invocation with409, but the subsequent readiness wait ended with lifecycle state `pausing` and native status `paused`. This was a fixture configuration defect, not an established upstream Emergency STOP defect.

The harness had disabled HEARTBEAT_SCHEDULER_ENABLED, which also disables native startup recovery needed to settle a controller lease after restart. The correction enables that scheduler only for the isolated connections pack, whose agents are owned local process fixtures. It preserves every STOP, cancellation, refusal, readiness and resumed-run assertion. Other packs and the complete CI selection remain unchanged; no failing pack is skipped.

Two independent fresh local connections runs with the corrected configuration passed12/12 checks, including a new real process run after resume; both hosts stopped cleanly. The first ran2026-12-23T14:49:02Z–14:51:27Z, the repeat14:51:44Z–14:53:54Z. Both used the same official server entry SHA256 `9098af7454930d364346f4a448d2f4ec54cd44a436628d2500933436f440d5ba` as the disabled-scheduler failure. Diagnostic company-policy script SHA256 was `01be475a6a1136ae1bbb2d24c7f9ecad6435e2014c26ee11fe5f32417d72f981`; corrected execution-host script SHA256 was `04457749e1344893bcaea23b166ccc4e72ed6b1e759206f665a29d6a6ba9be5a`, on parent4cdd599 with the diagnostic edits. The independent verifier separately reviewed the fixture; the observed reruns supply execution evidence.

Signed fixture correction commit `8d79763` was pushed normally and triggers the full CI matrix again. The corrected full run records 13 PASS, 4 FAIL and 1 BLOCKED; all 12 connection checks pass. [PR125](https://github.com/kujolang/paperclip/pull/125) is the signed maintenance replacement at `14cf18374baf2ca6f413cfb969f3f5b87d360834`: all five commits have GitHub-verified signatures and its tree exactly matches the original maintenance branch. Twelve of thirteen checks pass; required ARM job158681580308 was cancelled at15:17:10Z before execution because GitHub could not acquire a hosted runner and reported macOS ARM capacity constraints. It remains unmerged, with no protection bypass. Original PR115 and its branch are preserved; no force-push occurred. [PR124](https://github.com/kujolang/paperclip/pull/124) remains a draft upgrade candidate blocked by the independently reproduced concurrent job-scope defect and absent run-detail outlet. Local connections success does not qualify those blocked capabilities or supersede the full rerun.

The disposable macOS x64 host used Node26.12.1, CLI/server2026.1221.0, PostgreSQL18.1 (native18.1.0-beta.16), esbuild0.28.2, sharp0.35.6 and libvips1.3.5. Installation used --ignore-scripts with explicit metadata-derived native packages and validated PostgreSQL symlinks. Sanitized installed-version, result and script-hash records were preserved outside the repository; all stopped fixture state, raw logs, npm cache and the owned host prefix were removed. Existing host/configuration and global prefix were untouched.


## Corrected full qualification and delivery

[Corrected full run51361890236](https://github.com/kujolang/paperclip/actions/runs/51361890236) tested source `8d79763c0dfb931f71aa9c6adb40baa202c80229` via merge `e530458f484e9fcb71fe732808b69b244c04ef05`. Artifact17678100391 SHA-256 `6c6a7367d09d3309477c25a6230e788fc58c1891cf99ccf03a6bc27655315631` independently confirms **13 PASS, 4 FAIL, 1 BLOCKED** across all18 packs. Connections now passes12 checks, including real STOP cancellation, zero-work proof, persisted409 refusal and resumed execution. The initial failed run above is retained as evidence; it is not rewritten as a pass. Remaining failures are job-scope, queued admission, broad Dispatch and ordinary assurance; run-tab remains blocked. Corrected broad Dispatch reaches `uncertain` with `owner_lease_expired` at `dispatch-start`, classified `queue-reconciliation`; the initial broad failure remained pending. These are distinct observed failure states, not proof of an identical internal cause. All owned hosts stopped, no wrapper timeouts or container rescues occurred, and cleanup completed.

Corrected standard CI passes Linux x64/ARM363 tests with2 skips, Windows337 with28 skips, Intel macOS363 with2 skips, browser64, all SDK jobs and security checks. Required ARM macOS job158684041058 was cancelled before execution with explicit hosted-runner acquisition/capacity errors. Neither candidate nor maintenance has an all-green required-check gate. No protection, assertion, or production guard was bypassed.

The final documentation/evidence commit uses `[skip ci]` because it changes only README, CHANGELOG and this report/ledger, after the full source run above. This avoids repeating the same host matrix for evidence-only changes; it does not represent final-documentation-head CI as passed. Repository/package and diff checks are run locally. Candidate code and evidence are pushed to draft PR124, not promoted or published. Maintenance PR125 remains separately blocked by its unavailable ARM runner. The original unpublished checkout remains clean and unchanged.
