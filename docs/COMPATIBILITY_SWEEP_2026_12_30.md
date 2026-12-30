# Compatibility sweep — 2026-12-30

**Promotion remains blocked: fresh full-host qualification records13 PASS,4 FAIL and1 BLOCKED.** No historical PASS below is counted as a current result. Production promotion remains gated by actual released-host behavior and repository-required checks. No persistent deployment or package publication is authorized by this report.

## Baseline, configuration and target

The verified latest stable remains **Paperclip2026.1221.0**, published2026-12-22T17:37:02Z, exact commit `f5ed6c430eaae358e0312eaaebfc5c9ea036c9d7`. The prior candidate already pins this version; **no version bump is needed**. Runtime1.10.0 and19 pinned components remain unchanged. [Official release and migration guide](https://github.com/paperclipai/paperclip/releases/tag/v2026.1221.0).

Original user checkout `/Users/robertdevore/2026/Kujolang/kujo-repos/paperclip` remains tracked-clean at unpublished local main `8c2e1664b36cc5dde0171405c5277f2b69a663db`. Preserve its ahead1/behind6 divergence; do not reset, rebase or publish that work. Canonical remote main remains `5cc084cb2f77169f6463522b2e21044851abc981`. Original origin is `git@github.com:kujolang/paperclip.git`. The new isolated sweep branch is `codex/paperclip-sweep-2026-12-30`, derived from the Dec23 candidate `76e1d226e1dbb500186c2d1d24e1efebcb204ea5`.

The original checkout configures SDK1117/runtime1.8.1, while canonical main configures SDK1117/runtime1.10.0 and the candidate configures SDK1221/runtime1.10.0. Fresh inspection confirms both original installed manifests are absent. The previous candidate has installed SDK1221/runtime1.10.0. Public npm plugin0.3.0 still declares SDK1106/runtime1.8.1; npm CLI and SDK latest both resolve1221. No existing3100listener is observed. The default configuration remains local_trusted/private on127.0.0.1:3100 with embedded PostgreSQL; no running persistent host version is established. Separate host fork `/Users/robertdevore/2026/paperclip` remains `edc9bbbba12029a9f055d94d58c5a545bb2aaaba`; its historical run-outlet repair is not part of official1221. Installed/configured/running versions must not be conflated.

Applicable repository instructions and README govern the sweep. Before repository edits, the independent verifier ran fresh `npm run verify`:50 files,363 tests passed,2 platform skips,512.27seconds;19 component checksums,166 locked packages/67SBOM entries, typecheck/build/package passed. Five prefix contracts and seven copy-only npm probes passed, preserving original metadata. Preserve all user changes and secrets; use isolated identities, owned fixtures and no real provider/outbound effects.

## Fresh verification plan and evidence boundary

The full18-pack live-host workflow is rerun as **run51361890236 attempt2**, at tested source `8d79763c0dfb931f71aa9c6adb40baa202c80229`; source is identical to76e1d22 except its later documentation/evidence changes. Current job163320092540 and artifact18249690313 are independently verified; the artifact SHA-256 is `860c6dc228d118b2d3edefc05d4148c4f4211a14df3237f00397a8e32e8cdf35`. Actual1221 server entry SHA-256 remains `9098af7454930d364346f4a448d2f4ec54cd44a436628d2500933436f440d5ba`. An attempt number is essential because attempt1 belongs toDec23 and cannot be reused as today's proof. New branch delivery and final doc-head checks will be recorded separately.

No tests are silently skipped or downgraded; diagnostic quiescent workflows do not certify ordinary concurrency. Minimum1012, provider-specific execution, persistent local-trusted/shared-service operation and48-hour processJWTexpiry require separate environments and must remain explicitly uncertified if unavailable.

## Capability matrix

| Tool | Preconditions and expected side effects | Verification entry point | Target outcome |
|---|---|---|---|
|get-context|Readable project/issue workspace and bounded task; select files and retain scoped context manifest, without bulk content access.|production-core; integration.spec; workspace-authorization.spec| PASS referenced public host workflows and fresh local suite; exact checks retained in the Dec30 ledger. |
|get-context-content|Existing scoped, fresh selection; return only admitted selected content; deny stale/foreign/traversal requests.|production-core; integration.spec; workspace-authorization.spec| PASS referenced public host workflows and fresh local suite; exact checks retained in the Dec30 ledger. |
|review-changes|Canonical repository diff; native ChangeBucket/PatchBrief review, bounded redacted retained evidence, no repository edits.|production-core; plugin.spec| PASS referenced public host workflows and fresh local suite; exact checks retained in the Dec30 ledger. |
|capture-failure|Explicit bounded supplied failure details/log; redact and retain CaseFile evidence, no command rerun.|production-core; history.spec| PASS referenced public host workflows and fresh local suite; exact checks retained in the Dec30 ledger. |
|understand-repository|Canonical readable workspace; bounded Scout map and explicit partial scan metadata.|production-core; understand.spec| PASS referenced public host workflows and fresh local suite; exact checks retained in the Dec30 ledger. |
|check-kujo-source|Selected Git-visible .kujo source within 64 KiB; native check/lint diagnostics, no project execution.|production-core; language.spec| PASS referenced public host workflows and fresh local suite; exact checks retained in the Dec30 ledger. |
|preview-kujo-format|Same source admission; redacted proposed formatting, no source mutation.|production-core; language.spec| PASS referenced public host workflows and fresh local suite; exact checks retained in the Dec30 ledger. |
|inspect-kujo-packages|Selected canonical Kennel manifest and adjacent lock; validate declared metadata, retain evidence, no install/fetch or dependency-path following.|production-core/packages; packages.spec| PASS referenced public host workflows and fresh local suite; exact checks retained in the Dec30 ledger. |
|inspect-task-contract|Selected declared Spec contract; report criteria/checks as not-run unless separately observed.|production-core; spec-contracts.spec| PASS referenced public host workflows and fresh local suite; exact checks retained in the Dec30 ledger. |
|inspect-architecture|Admitted Fence policy/workspace; native boundary findings, coverage and threshold evidence.|production-core; fence.spec; fence-snapshot.spec| PASS referenced public host workflows and fresh local suite; exact checks retained in the Dec30 ledger. |
|inspect-artifact-drift|Admitted workspace; native Concord drift leads and coverage, no automatic repair.|production-core; concord.spec| PASS referenced public host workflows and fresh local suite; exact checks retained in the Dec30 ledger. |
|inspect-release-readiness|Admitted workspace; native ShipCheck readiness metadata; does not execute tests/linters or publish.|production-core; shipcheck.spec| PASS referenced public host workflows and fresh local suite; exact checks retained in the Dec30 ledger. |
|import-verification|Validated explicit imported claims, including RunLedger/Watchdog metadata; retained scoped evidence, no fabricated acceptance attestation.|production-core/accountability/assurance; verification.spec; runledger.spec| PASS direct core/accountability imports; assurance-related evidence additionally exercised in quiescent diagnostic. |
|list-capabilities|Valid context/config; report 22 projections and actual readiness; readiness grants no execution permission.|production-core; abilities.spec| PASS referenced public host workflows and fresh local suite; exact checks retained in the Dec30 ledger. |
|list-evidence|Authorized company/entity; issue scope requires assigned project-backed issue; run scope supports projectless context. Scoped redacted history; no execution or cross-tenant lookup.|production-core/eval; history.spec| PASS referenced public host workflows and fresh local suite; exact checks retained in the Dec30 ledger. |
|get-evidence|Authorized exact retained record; integrity/scope validation and redacted contents/export.|production-core/eval; history.spec| PASS referenced public host workflows and fresh local suite; exact checks retained in the Dec30 ledger. |
|manage-evaluation|Explicit enable/profile, issue workspace, exact human-only confirmation; native Eval, results/cancel/recovery, retained plan/outcome.|production-eval; eval-public.spec; eval-host.spec| PASS broad direct native execution, exact approval, stale denial, no-overwrite/recovery and process-agent cases. |
|manage-kujo-execution|Explicit enable/profile, frozen admitted source and exact human approval; bounded native source/test run, attribution, stale denial and cancellation.|production-source; source-execution.spec| PASS broad direct native execution, exact approval, stale denial, no-overwrite/recovery and process-agent cases. |
|manage-kujo-starter|Explicit enable/profile, four canonical kinds and approved destination; no-overwrite creation, conflict preservation, idempotent recovery; never starts generated server.|production-starters; starter-creation.spec; starter-publication.spec| PASS broad direct native execution, exact approval, stale denial, no-overwrite/recovery and process-agent cases. |
|manage-kujo-workflow|Explicit enable/profile and owned 0700 private state folder; queued scheduled offline Dispatch, human checkpoints, receipts/restart/cancel.|production-workflows/core; dispatch-*.spec; workflows.spec| FAIL ordinary scheduled/concurrent execution; PASS inspect/list/approval/persistence and real-cron quiescent diagnostic only. |
|manage-project-knowledge|Explicit local file selection/private storage; native indexing and cited queries, freshness/delete and revision preservation.|production-knowledge/core; knowledge-*.spec| PASS referenced public host workflows and fresh local suite; exact checks retained in the Dec30 ledger. |
|manage-kujo-assurance|Explicit enabled PackWrite/Lens/Muzzle/Workcell configuration and exact approval; scheduled native results, cleanup/cancel/recovery. Workcell additionally requires explicit local Docker endpoint and immutable existing image.|production-assurance; assurance-*.spec| FAIL ordinary concurrent execution; PASS native outcomes, recovery and team workflows only in quiescent diagnostic. |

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
| Installation, configuration, runtime, restart | install/core/admission; isolated authenticated host and pinned runtime; retain identities/settings/evidence after restart | PASS core/install/restart; persistent local-trusted deployment remains uncertified. |
| Authentication and permissions | connections/core/admission; assigned real process agent and company connection; reject missing/Off/foreign/forged/revoked authority, require human approval | PASS core/admission negatives and all12 connections checks, including native STOP/proof/restart409/resume and key expiry200→401. |
| Agent execution and receipts | broad/admission; checked-out running process adapter and exact approval; retain native pass/fail/structured outputs, no replay | PASS direct native Eval/source/starter and process-agent attribution; scheduled execution remains FAIL. |
| Context/history/private entities | core/broad; canonical authorized workspace and retained record; bounded two-stage reads, export/compare/attach/clear, reject stale/private/foreign inputs | PASS scoped core/broad reads, redaction, stale/private/foreign denials and retained history. |
| Cancellation, timeout, interrupted recovery | admission/broad; owned subprocess and public requests; stop child, immutable cancellation, uncertain lost outcome | PASS direct cancellation/crash/restart/no replay; local timeout checks pass. Scheduled recovery remains FAIL. |
| Duplicates/concurrency/admission limits | admission and unit suite; duplicate card/start and concurrent cancellation; no replay, bounded20 requests/two running | PASS duplicate/replay/concurrent cancellation; target two-running-owner assertion after failed queue stage is BLOCKED. Baseline and local coverage pass. |
| Jobs/polling/scheduled unattended run | admission/broad/assurance and CI wrapper; enabled jobs, no provider effects; durable pickup/completion | FAIL overlap, queued admission, ordinary Dispatch and assurance. Baseline1117 and quiescent diagnostic controls PASS, not production qualification. |
| Events/acceptance observer | events; observeHandoffs and issue.updated; retain deduplicated incomplete/changed evidence without native status mutation or execution | PASS events4checks, including deduplication and no native status mutation. |
| Accountability/delegation | accountability and local accountability suites; actual four-agent hierarchy, retained RunLedger imports and scoped cursor | PASS accountability; four host-token agents and52-task pagination pass in quiescent assurance diagnostic. |
| UI | ui/run-tab; actual authenticated browser; default task/Classic/project display and navigation isolation | PASS actual default task, Classic issue, project and company isolation; BLOCKED released run outlet. Separate browser suite64PASS. |
| Docker/Lens/team assurance | assurance; explicit immutable local Docker image, pinned browser and RunLedger fixture; execute native checks/cleanup with independent agent evidence | PASS six native outcomes and team journey only in quiescent diagnostic; FAIL ordinary concurrent execution. |
| Health/logs/diagnostics/cleanup | every pack; actual package hash/health version, scheduler public records, whitelisted errors; stop host/remove only owned fixtures | PASS actualhost/version/diagnostics; all18hosts stopped, zero wrapper timeouts/rescues, ownedfixture/image cleanup completed. |
| Existing data/config | install; stopped baseline backup, legacy connection before fixture repair; preserve identity/login/evidence and second restart | PASS stopped disposable1117→1221 migration, legacyconnection before fixture activation, login/identity/evidence and secondrestart; shared/provider state not certified. |




## Host operations and execution modes

Inventory derives from src/worker.ts, manifest.ts and typed PluginContext calls throughout src. Preconditions are an activated, correctly scoped plugin and admitted company/entity; each call additionally enforces the capability and local privacy/configuration rules.

| Paperclip operations | Expected effects and fresh verification pack | Outcome |
|---|---|---|
| tools.register, actions.register, data.register, config.get | Register22tools and board data/actions; validate disabled/enabled configuration and catalog; core/admission/connections | PASS referenced public host workflows and fresh local suite; exact checks retained in the Dec30 ledger. |
| projects.get, getPrimaryWorkspace, getWorkspaceForIssue; issues.get; localFolders.status | Canonical authorized workspace, parent/privacy/company checks; core/broad/knowledge | PASS referenced public host workflows and fresh local suite; exact checks retained in the Dec30 ledger. |
| state.get/set/delete; db.namespace/query/execute | Scoped bounded history, migration, durable execution claims and deletion; core/install/knowledge/job-scope/assurance | PASS core/install persistence and migration; FAIL overlapping background invocation. |
| issues.requestConfirmation, listInteractions | Exact human approval and revocation, stale/foreign denial; broad/assurance | PASS referenced public host workflows and fresh local suite; exact checks retained in the Dec30 ledger. |
| issues.documents.upsert | Explicit retained evidence attachment; core/broad | PASS referenced public host workflows and fresh local suite; exact checks retained in the Dec30 ledger. |
| issues.summaries.getOrchestration | Scope-bound delegation and cursor pagination; accountability/assurance; newest100-run caveat remains | PASS accountability and quiescent assurance diagnostic, including scope-bound pagination; concurrent scheduling remains FAIL. |
| events.on(issue.updated) | Deduplicated acceptance observation without autonomous status mutation; events | PASS referenced public host workflows and fresh local suite; exact checks retained in the Dec30 ledger. |
| jobs.register | dispatch-workflows and assurance-workflows minute schedules; pickup, receipts, recovery, concurrency; admission/job-scope/workflows/assurance | FAIL ordinary scheduled/concurrent execution; PASS inspect/list/approval/persistence and real-cron quiescent diagnostic only. |
| activity.log; logger.info/warn | Sanitized activity/operational diagnostics; core/events/negative fixtures | PASS referenced public host workflows and fresh local suite; exact checks retained in the Dec30 ledger. |


Supported modes remain local pinned Kujo child processes and genuine Paperclip process agents. Workcell requires an explicit local Docker endpoint and immutable image; Lens requires its matching browser. Managed skills are declaration-only. Provider adapters, remote Workcell/Podman, live Watchdog routing and browser credential reuse are not claimed. Authenticated fixtures do not certify local-trusted deployment behavior or 48-hour process-token expiry.


## Board data and action entry points

Derived from `src/worker.ts` registrations and the six feature bridges, acceptance and delegation sources. These names are public board entry points in addition to the 22 agent tools; similarly named tools do not substitute for exercising the board interface. Outcomes distinguish direct public operations from failed concurrent scheduling and diagnostic-only execution.

| Exact entry points | Preconditions, expected effect and verification pack | Outcome |
|---|---|---|
| Data: `doctor`, `detail` | Doctor accepts optional company configuration; detail requires company/entity identity and readable project/issue where applicable. Return runtime/configuration readiness and bounded entity evidence. [Core](../scripts/acceptance/production-core.mjs), [UI](../scripts/acceptance/production-ui.mjs). | PASS referenced public host workflows and fresh local suite; exact checks retained in the Dec30 ledger. |
| Actions: `inspect-release-readiness`, `inspect-artifact-drift`, `inspect-architecture`, `inspect-kujo-packages`, `inspect-task-contract`, `understand-repository` | Enabled feature and admitted canonical workspace; native inspection with retained scoped evidence, no project execution. [Core](../scripts/acceptance/production-core.mjs). | PASS referenced public host workflows and fresh local suite; exact checks retained in the Dec30 ledger. |
| Actions: `check-kujo-source`, `preview-kujo-format` | Admitted Git-visible source and bounded inputs; diagnostics or formatting preview without source writes. [Core](../scripts/acceptance/production-core.mjs). | PASS referenced public host workflows and fresh local suite; exact checks retained in the Dec30 ledger. |
| Actions: `generate-review`, `generate-context`, `capture-failure`, `import-verification` | Valid company/entity, enabled feature and validated bounded input; retain redacted review/context/failure/imported claims without treating imported claims as native verification. [Core](../scripts/acceptance/production-core.mjs), [accountability](../scripts/acceptance/production-accountability.mjs). | PASS direct core/accountability imports; assurance-related evidence additionally exercised in quiescent diagnostic. |
| Actions: `preview-starter`, `run-example` | Valid admitted entity/configuration; preview bundled starter or execute the fixed bundled example, without starting a generated server. [Core](../scripts/acceptance/production-core.mjs). | PASS broad starter previews and install fixed bundled example. |
| Actions: `inspect-evidence`, `export-evidence`, `compare-evidence`, `attach-evidence` | Retained enabled evidence in the same scope; inspect freshness, export or compare. Attachment additionally requires an authenticated human in the company and an issue target; writes an issue document and audit entry. [Core](../scripts/acceptance/production-core.mjs), [Eval](../scripts/acceptance/production-eval.mjs). | PASS referenced public host workflows and fresh local suite; exact checks retained in the Dec30 ledger. |
| Action: `clear-artifacts` | Readable project/issue target; clear scoped artifacts and record activity. [Core](../scripts/acceptance/production-core.mjs). | PASS referenced public host workflows and fresh local suite; exact checks retained in the Dec30 ledger. |
| Actions: `manage-evaluation`, `manage-kujo-execution`, `manage-kujo-starter` | Each exposes `inspect`, `prepare`, `start`, `status`, `cancel`, `list`. Require admitted issue/workspace, enabled profile, exact preparation/approval and current assignment. Native execution or no-overwrite starter creation produces durable scoped receipts; list also reconciles recovery/history. [Eval](../scripts/acceptance/production-eval.mjs), [source](../scripts/acceptance/production-source.mjs), [starters](../scripts/acceptance/production-starters.mjs). | PASS broad direct native execution, exact approval, stale denial, no-overwrite/recovery and process-agent cases. |
| Action: `manage-kujo-workflow` | `inspect`, `prepare`, `start`, `status`, `cancel`, `observe`, `list`, `decide`. Requires enabled workflow/private storage and exact confirmation; durable scheduled Dispatch with human checkpoint decisions. [Workflows](../scripts/acceptance/production-workflows.mjs). | FAIL ordinary scheduled/concurrent execution; PASS inspect/list/approval/persistence and real-cron quiescent diagnostic only. |
| Action: `manage-kujo-assurance` | `discover`, `inspect`, `prepare`, `start`, `status`, `cancel`, `recover`, `list`. Requires enabled admitted assurance selection and exact approval; native scheduled results. Recovery is human-only and limited to owned resources. Docker/Lens have additional local prerequisites. [Assurance](../scripts/acceptance/production-assurance.mjs). | FAIL ordinary concurrent execution; PASS native outcomes, recovery and team workflows only in quiescent diagnostic. |
| Action: `manage-project-knowledge` | `discover`, `status`, `list`, `ingest`, `query`, `freshness`, `delete`. Admitted project/issue and explicit selected files/revision; retain local index, return cited results, preserve stale/replacement constraints and scoped deletion. [Knowledge](../scripts/acceptance/production-knowledge.mjs). | PASS referenced public host workflows and fresh local suite; exact checks retained in the Dec30 ledger. |
| Action: `kujo-acceptance` | `status`, `approve`, `waive`; authenticated company human and readable issue. Validate current native evidence; explicit approval/waiver records local acceptance without implicitly changing native issue status. [Accountability](../scripts/acceptance/production-accountability.mjs), [assurance](../scripts/acceptance/production-assurance.mjs). | PASS accountability and quiescent assurance diagnostic, including scope-bound pagination; concurrent scheduling remains FAIL. |
| Action: `kujo-delegation` | Readable root issue and authenticated company human; optional validated cursor, no operation selector. Return scoped 50-item evidence pages with membership-bound cursor and native attribution, retaining the host 100-run caveat. [Accountability](../scripts/acceptance/production-accountability.mjs), [assurance](../scripts/acceptance/production-assurance.mjs). | PASS accountability and quiescent assurance diagnostic, including scope-bound pagination; concurrent scheduling remains FAIL. |


## Fresh upstream source review

## Target and provenance

Fresh official releases/latest and the release list both identify **2026.1221.0**, published **2026-12-22T17:37:02Z**, exact tag commit **f5ed6c430eaae358e0312eaaebfc5c9ea036c9d7**. No newer stable release is published at this check; the existing1221 candidate therefore needs fresh qualification, not a speculative version bump. [Official release/upgrade guide](https://github.com/paperclipai/paperclip/releases/tag/v2026.1221.0). The GitHub web latest redirect independently agrees. Unreleased master activity is not target capability.

Fresh exact-tag downloads cover26 source files. The24 files also retained fromDec23 match byte-for-byte. `source-inventory.json` records SHA-256 and URLs. Fresh1214-to1221 comparison (`1214-1221-comparison.json`) confirms loader, job scheduler, database, managed skills, legacy connection access and process adapter unchanged. Worker manager adds only closed refusal-data serialization; host services changes two human-actor error descriptions. These are static observations, not new live passes.

[Scoped-version installer PR12745](https://github.com/paperclipai/paperclip/pull/12745) remains **open, unmerged**, with no merge commit. It cannot justify removing the workaround. Its source and API state were freshly retrieved.

## All16 retained workarounds

Target-source links use [the immutable1221 release tree](https://github.com/paperclipai/paperclip/tree/v2026.1221.0).

| Item / affected behavior | Fresh evidence and disposition | Fresh verification outcome / limits |
|---|---|---|
| Background invocation scope / queued Dispatch and assurance | `server/src/services/plugin-worker-manager.ts`1270–1323 derives no runJob identity;2860–2882 rejects absent scope while another invocation is active;2944–2945 preserves INVOCATION_SCOPE_DENIED. Scheduler unchanged. Retain guards; no local synthetic authority. | FAIL ordinary concurrency. Actual concurrent job-scope, admission, broad and assurance packs with1117 controls; quiescent pass alone insufficient. |
| Run-detail tab | All three AgentDetail pages freshly inspected; no run PluginSlotMount/usePluginSlots/detailTab outlet. Historical fork repair remains outside official target. Retain read-only component and limitation. | BLOCKED missing released outlet. Actual released browser run-tab plus default/Classic/project UI. |
| Scoped inline package version | Loader1336 forms install spec but1358 retains raw packageName for directory resolution. PR12745 unmerged. Keep separate `--version`. | PASS referenced fresh local/public host checks; retained workaround. Real CLI inline-version negative and separate-version positive. |
| Global prefix recovery | Loader88 defaults to homedir/.paperclip/plugins. Keep isolated HOME and copy-only recovery probes; never repair the real prefix during verification. | PASS referenced fresh local/public host checks; retained workaround. Five contracts/seven disposable npm probes plus original metadata hashes. |
| Added capabilities | Loader1942–1945 still requires administrator approval for newly requested capabilities. Keep non-purge reinstall and existing state. | PASS referenced fresh local/public host checks; retained workaround. Identity/config/approval/receipt retention across reinstall/restart. |
| Minimum host1012 | No fresh target evidence certifies the minimum version, and unknown0.0.0 is not authorization. Keep explicit minimum contract and blocked certification. | BLOCKED actual1012 environment unavailable. Separate actual1012 host needed;1117/1221 do not substitute. |
| RPC/long operations | Worker manager83 remains30,000ms. Keep local27-second bound, durable queued receipts and no ambiguous replay. | PASS referenced fresh local/public host checks; retained workaround. Timeout/cancellation/restart public workflows and focusedlocal tests. |
| Scalar SQL | Database305–325 binds each positional parameter as a scalar. Keep scalar IN expansion. | PASS referenced fresh local/public host checks; retained workaround. History/state/database regression suite and live persistence. |
| Fixed namespace | Database33–43 still derives slug/hash; manifest namespace remains persistent identity. Retain fixed namespace and migrations. | PASS referenced fresh local/public host checks; retained workaround. Disposable upgrade/restart retained records. |
| Private entity authorization | Host-services2063–2072 returns execution workspace metadata after company matching. Keep plugin parent/project/privacy admission. | PASS referenced fresh local/public host checks; retained workaround. Public private/foreign/stale/traversal negatives. |
| Default task versus Classic UI | IssueDetail3373 forces chat in new shell;3976 declares ClassicdetailTab;8514taskDetailView. Keep both surfaces. | PASS referenced fresh local/public host checks; retained workaround. Actual default/Classic/project/company-switch browser tests. |
| Bounded preview/content | No replacement in target plugin host or release notes. Keep bounded copies, two-stage content selection, frozen inputs and stale denial. | PASS referenced fresh local/public host checks; retained workaround. Exact previews/read admission, mutation/foreign negatives. |
| Workflow retention, offline-provider and general-v2 recovery | Host native recovery does not replace integration receipts,20-parent retention, explicit supported offline provider or ambiguous-outcome handling. Keep them. | PASS local/quiescent recovery; FAIL ordinary scheduled completion. Scheduled Dispatch, human checkpoint/restart/cancel; distinguish concurrent versus diagnostic. |
| Delegation history/pagination | Host-services1319 retains newest100-run cap. Keep membership-bound cursors and completeness caveat. | PASS52-task quiescent diagnostic and scope negatives. 52tasks across50/2 pages, changed membership and agent attribution. |
| Managed catalog distribution | Loader1305 still refuses non-local managed install outside current image catalog. Self-hostnpm support does not imply managed cloud admission. Keep distribution limitation. | PASS self-host install; managed-cloud admission N/A. Actual self-host install; managed cloud N/A unless separately authorized/supported. |
| Managed skill storage | Managed-skills251 still reads individual files through skills.readFile. Keep declaration/storage assumptions; no new execution driver claimed. | PASS declaration checks; execution N/A. Declaration/config tests; skill execution N/A. |

All16 dispositions are retain or explicitly blocked/N/A. No native replacement has been established. Dec23 test outcomes must not be relabelled as Dec30 observations.

## Cumulative compatibility and migrations

Fresh official release bodies and migration journals were retrieved for1117,1202,1207,1214 and1221. `release-chain.json` records exact publication dates and links; `journal-*.json` preserves the observed journals. Counts are450,498,512,519,531 journal entries: **81 new migrations from1117**, **12 from1214**, **zero from the current1221 candidate**. Tag numbering gaps mean entry count is authoritative.

- [1202](https://github.com/paperclipai/paperclip/releases/tag/v2026.1202.0): company tool connections/legacy migration0491; fresh activation while preserving Off/Ask-first; local-trusted descendants need run credentials; project storage409 and environment field changes; board-only budget edits; agent interaction permissions and bounded retry refusal.0465 needs duplicate BetterAuth provider/account preflight;0466/0467 preserve project values through a lock. No new mandatory Kujo variable. Retired public-MCP off switch and delegated token reveal/OAuth changes require deployment review, not fixture policy bypass.
- [1207](https://github.com/paperclipai/paperclip/releases/tag/v2026.1207.0): strict agent keys/expiry, channel scopes and structured result422; SDK list pagination/schema and worker-unavailable behavior; task deletion/deferred cleanup;0500 makes responsibility-originated tasks private even with feature off;0511 scope backfill. Self-host Google sign-in and retired AWS/review-bot switches are outside local-process qualification.
- [1214](https://github.com/paperclipai/paperclip/releases/tag/v2026.1214.0): gateway context requires matching project and rejects injected project on projectless issue; unexpected exception redaction, invocation execution-run IDs and deleted-content replay protections. Agent run-evidence remains the supported projectless positive. Company list/assignee constraints and connection recreation matter to existing public fixtures. New child-created events do not replace the integration's issue.updated subscription; task UI changes do not add the run outlet.
- [1221](https://github.com/paperclipai/paperclip/releases/tag/v2026.1221.0): persistent native company STOP, attempted-run budgets and AI billing restrictions; defaults allow_paid/not stopped. Membership cache defaults5seconds and agent-key expiry still requires real request testing. Closed refusal serialization preserves authorization. Labels/question UI and account-cleared browser state require regression coverage.0521–0532 include concurrent indexes, OAuth-purpose backfill, records, labels and company policies; none drops a column/table. New upstream record databases/connectors/voice do not become supported Kujo features automatically.

## Fixture configuration and rollback

Fresh `server/src/index.ts`1918–1919 confirms the native startup recovery passes are disabled when heartbeatSchedulerEnabled is false. The Dec23 connections-only scheduler correction remains justified: its owned local process agents need native recovery after restart. It does not assert that all lifecycle processing is gated or that company STOP governs global plugin jobs. Preserve all STOP/proof/restart409/resume assertions and rerun.

Migration tests must use stopped disposable/backed-up data. A practical rollback pairs stopped database, object/file storage, configuration/master key and matching binaries; never downgrade binaries alone against migrated state. Review0465 duplicates,0466/0467 project locking/value preservation,0491 access conversion,0500 privacy and0511 scope backfill. The target's additive changes do not guarantee reversible data compatibility, especially previously enrolled remote workspace storage. Native provider sessions, shared/cloud deployment and consequential outbound connectors remain outside deterministic process-adapter evidence.


## Current host results — independently verified

| Pack | Dec30 outcome | Evidence |
|---|---|---|
| job-scope | FAILED | 3 completed checks; Dec30 attempt2 ledger. |
| baseline-job-scope | PASSED | 4 completed checks; Dec30 attempt2 ledger. |
| admission | FAILED | 15 completed checks; Dec30 attempt2 ledger. |
| baseline-admission | PASSED | 18 completed checks; Dec30 attempt2 ledger. |
| baseline-workflows | PASSED | 7 completed checks; Dec30 attempt2 ledger. |
| baseline-assurance | PASSED | 12 completed checks; Dec30 attempt2 ledger. |
| core | PASSED | 7 completed checks; Dec30 attempt2 ledger. |
| broad | FAILED | 27 completed checks; Dec30 attempt2 ledger. |
| knowledge | PASSED | 4 completed checks; Dec30 attempt2 ledger. |
| accountability | PASSED | 2 completed checks; Dec30 attempt2 ledger. |
| events | PASSED | 4 completed checks; Dec30 attempt2 ledger. |
| connections | PASSED | 12 completed checks; Dec30 attempt2 ledger. |
| install | PASSED | 6 completed checks; Dec30 attempt2 ledger. |
| ui | PASSED | 5 completed checks; Dec30 attempt2 ledger. |
| run-tab | BLOCKED | 5 completed checks; Dec30 attempt2 ledger. |
| assurance | FAILED | 2 completed checks; Dec30 attempt2 ledger. |
| assurance-quiescent | PASSED | 12 completed checks; Dec30 attempt2 ledger. |
| workflows-quiescent | PASSED | 7 completed checks; Dec30 attempt2 ledger. |

## Reproducible verification and delivery

```sh
npm ci --ignore-scripts
npm run verify
npm run test:ui
python3 scripts/acceptance/test-prefix-recovery.py
node scripts/acceptance/ci-host.mjs
```

The host workflow installs the exact candidate SDK's official host and the preserved1117 migration baseline. Empty pack selection runs all18; explicit subsets and quiescent diagnostics cannot replace full qualification. Prefix recovery uses an owned copy with explicit `--prefix` and `--backup`, and compares original metadata; no npm repair is run against the real prefix. Required native browser/container prerequisites must be observed in the selected environment.

The [sanitized ledger](verification/paperclip-2026-12-30.json) retains current source hashes, check outcomes and diagnostics; prior runs remain historical provenance only. No protected merge or package publication is implied by pushing this report.


## Final verification, limits and delivery

The new worktree also passed `npm run verify`:50 files,363 tests,2 skips,582.51seconds; contracts, typecheck,19 components,166 locked packages/67SBOM entries, build and package validation passed. Baseline and candidate logs have sanitized hashes in the ledger. Final report-only packaging and link/diff checks passed. Fresh CI attempt2 passes Linux x64/ARM363 tests each with2 skips, Intel macOS363/2, Windows337/28, and64 browser tests. Required ARM macOS job163320808055 was cancelled before executing any step: the authenticated Actions page reports hosted-runner acquisition failure and macOS ARM capacity constraints. Existing SDK/security passes were read as retained checks, not rerun or labelled fresh; local static/typecheck/supply-chain checks are fresh.

The full18-pack artifact was created onDecember30, not reused fromDecember23. All18 owned hosts stopped; no wrapper timeout or container rescue occurred; owned fixtures and image tag were removed. The overlap repro has one RPC-32005 INVOCATION_SCOPE_DENIED and a pending receipt. Queued admission stays pending. Broad Dispatch and ordinary assurance reach uncertain/owner_lease_expired with queue-reconciliation diagnostics. These observed states are recorded separately; do not infer identical internal causes solely from failure. Native STOP/resume passes12 connection checks. Quiescent assurance passes six native outcomes, four real process agents and52-task pagination; real-cron Dispatch also passes diagnostically. Neither qualifies normal concurrent background execution.

All16 workarounds remain retained or explicitly blocked/N/A; none has a released, verified native replacement. Minimum1012 certification, persistent local-trusted/provider environments,48-hour process-token expiry and target two-running-owner assertion after the failed queue stage remain blocked or outside this supported deterministic scope. No unavailable test is counted as passed.

Signed maintenance PR125 remains unmerged at14cf183:five signatures freshly verified, tree identical to9f7e781, twelve retained required passes, and fresh ARM retry163320500098 cancelled for explicit runner acquisition/capacity failure. No branch protection or credential permission was changed. Original PR115 and branches remain preserved. Main stays5cc084c; the original unpublished checkout remains clean8c2e166.

This sweep changes only documentation and sanitized evidence. Exact SDK/shared1221, runtime1.10.0, lockfile, integration code and all assertions remain unchanged. The signed evidence commit is pushed to the Dec30 branch and fast-forwards existing draft PR124's Dec23 branch, avoiding another duplicate upgrade PR. Its `[skip ci]` marker applies only to documentation after the complete fresh source rerun; the final documentation head is not claimed to have a green required-check gate. No deployment or package publication occurred.
