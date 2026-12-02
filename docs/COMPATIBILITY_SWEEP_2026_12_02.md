# Compatibility sweep — 2026-12-02

**Blocked, not a full compatibility certification. No dependency or integration behavior changed.**

## Baseline and release
Official latest stable remains2026.1117.0, published2026-11-18T22:20:29Z (heading November17). Fresh releases/latest and tag-ref queries return c0f132898d2a2677312d8c72096187b27a3d9a38, identical to November25. No intervening stable release/migration target exists. [Official release and migration guide](https://github.com/paperclipai/paperclip/releases/tag/v2026.1117.0).

Original checkout is clean on local main8c2e166, ahead1/behind4 at baseline; origin git@github.com:kujolang/paperclip.git, canonical main5985ce8. The local unpublished Eval incomplete-outcome commit was preserved without rebasing, resetting or publishing it. Canonical main added rooted context/evidence hardening (#106), bounded artifacts/processes (#107), bounded Windows cleanup (#108), and post-preparation authority revalidation (#109).

Package0.3.0, configured/installed SDK1117, runtime1.8.1,19 components and22 tool projections are unchanged. npm paperclipai latest also returned1117; SDK registry lookup failed ENOSPC and is not claimed successful.

Separate host checkout /Users/robertdevore/2026/paperclip remains clean at edc9bbb on codex/goal-issue-tracker-plugin, without node_modules; no port3100 listener observed. Running host version is unestablished. No shared service or persistent database changed.

## Evidence
| Check | Current outcome |
|---|---|
| Official release/tag/installer PR | PASS: unchanged immutable release; PR12745 still open/unmerged |
| Original checkout static checks | PASS: repository,38 definitions/4 profiles/22 projections, verification contract, typecheck,19 component hashes,165 locked packages/68 SBOM entries; zero advisories |
| Independent focused tests on8c2e166 |17 passed,1 skipped in8.36s: eval-native.spec.ts and assurance.spec.ts |
| Focused skip | Real candidate exit-class qualification needs KUJO_EVAL_CANDIDATE_ROOT. Fixture-based exit2 assertions are not actual candidate qualification. |
| Isolated canonical5985ce8 full npm run verify | FAILED exit1 after passing static/typecheck stages. Multiple Dispatch/execution/Eval/supervisor/assurance tests failed; runner terminated without complete summary. Individual causes remain unclassified; do not attribute every failure to disk or claim a product regression without reproduction. Build/pack not reached. |
| Storage | BLOCKED:130MiB initially,116MiB later; npm registry write, independent report write and shell report preparation returned ENOSPC. Host installation previously needed about1.1GiB plus DB/fixtures/browser. |
| Docker | BLOCKED: desktop-linux unavailable; colima-kujo-workcell socket absent. No daemon started or image pulled. |
| Fresh host/browser/migration qualification | BLOCKED by storage. No host identities/services/databases created. |
| Existing canonical remote CI | Historical platform/browser/SDK passes observed; push dependency-review entries skipped. Not fresh live compatibility evidence. |

Independent verifier inspected changes and ran focused/static checks. Task-local logs: work/sweep-20261202/independent-focused.log and canonical-verify.log. Independent Markdown persistence failed; it is not claimed saved. Raw logs/payloads are excluded. A temporary canonical worktree was removed after the failed verification; original main was untouched.

## Capability matrix
Manifest/component contracts are unchanged. Preconditions, side effects and public entry points follow the current implementation. Every fresh host outcome is BLOCKED; November25 results do not certify subsequent hardening.

| Public tool | Preconditions and expected side effects | Verification entry point to rerun | Current host outcome |
|---|---|---|---|
|get-context|Readable project/issue workspace and bounded task; select files and retain scoped context manifest, without bulk content access.|production-core; integration.spec; workspace-authorization.spec|BLOCKED: no live host this run|
|get-context-content|Existing scoped, fresh selection; return only admitted selected content; deny stale/foreign/traversal requests.|production-core; integration.spec; workspace-authorization.spec|BLOCKED: no live host this run|
|review-changes|Canonical repository diff; native ChangeBucket/PatchBrief review, bounded redacted retained evidence, no repository edits.|production-core; plugin.spec|BLOCKED: no live host this run|
|capture-failure|Explicit bounded supplied failure details/log; redact and retain CaseFile evidence, no command rerun.|production-core; history.spec|BLOCKED: no live host this run|
|understand-repository|Canonical readable workspace; bounded Scout map and explicit partial scan metadata.|production-core; understand.spec|BLOCKED: no live host this run|
|check-kujo-source|Selected Git-visible .kujo source within 64 KiB; native check/lint diagnostics, no project execution.|production-core; language.spec|BLOCKED: no live host this run|
|preview-kujo-format|Same source admission; redacted proposed formatting, no source mutation.|production-core; language.spec|BLOCKED: no live host this run|
|inspect-kujo-packages|Selected canonical Kennel manifest and adjacent lock; validate declared metadata, retain evidence, no install/fetch or dependency-path following.|production-core/packages; packages.spec|BLOCKED: no live host this run|
|inspect-task-contract|Selected declared Spec contract; report criteria/checks as not-run unless separately observed.|production-core; spec-contracts.spec|BLOCKED: no live host this run|
|inspect-architecture|Admitted Fence policy/workspace; native boundary findings, coverage and threshold evidence.|production-core; fence.spec; fence-snapshot.spec|BLOCKED: no live host this run|
|inspect-artifact-drift|Admitted workspace; native Concord drift leads and coverage, no automatic repair.|production-core; concord.spec|BLOCKED: no live host this run|
|inspect-release-readiness|Admitted workspace; native ShipCheck readiness metadata; does not execute tests/linters or publish.|production-core; shipcheck.spec|BLOCKED: no live host this run|
|import-verification|Validated explicit imported claims, including RunLedger/Watchdog metadata; retained scoped evidence, no fabricated acceptance attestation.|production-core/accountability/assurance; verification.spec; runledger.spec|BLOCKED: no live host this run|
|list-capabilities|Valid context/config; report 22 projections and actual readiness; readiness grants no execution permission.|production-core; abilities.spec|BLOCKED: no live host this run|
|list-evidence|Authorized company/entity; scoped redacted retained history; no execution or cross-tenant lookup.|production-core/eval; history.spec|BLOCKED: no live host this run|
|get-evidence|Authorized exact retained record; integrity/scope validation and redacted contents/export.|production-core/eval; history.spec|BLOCKED: no live host this run|
|manage-evaluation|Explicit enable/profile, issue workspace, exact human-only confirmation; native Eval, results/cancel/recovery, retained plan/outcome.|production-eval; eval-public.spec; eval-host.spec|BLOCKED: no live host this run|
|manage-kujo-execution|Explicit enable/profile, frozen admitted source and exact human approval; bounded native source/test run, attribution, stale denial and cancellation.|production-source; source-execution.spec|BLOCKED: no live host this run|
|manage-kujo-starter|Explicit enable/profile, four canonical kinds and approved destination; no-overwrite creation, conflict preservation, idempotent recovery; never starts generated server.|production-starters; starter-creation.spec; starter-publication.spec|BLOCKED: no live host this run|
|manage-kujo-workflow|Explicit enable/profile and owned 0700 private state folder; queued scheduled offline Dispatch, human checkpoints, receipts/restart/cancel.|production-workflows/core; dispatch-*.spec; workflows.spec|BLOCKED: no live host this run|
|manage-project-knowledge|Explicit local file selection/private storage; native indexing and cited queries, freshness/delete and revision preservation.|production-knowledge/core; knowledge-*.spec|BLOCKED: no live host this run|
|manage-kujo-assurance|Explicit enabled PackWrite/Lens/Muzzle/Workcell configuration and exact approval; scheduled native results, cleanup/cancel/recovery. Workcell additionally requires explicit local Docker endpoint and immutable existing image.|production-assurance; assurance-*.spec|BLOCKED: no live host this run|

Other supported surfaces also require fresh live verification: install/config/doctor; default inline task, Classic issue and project tabs; history/export/compare/attach/clear; agent registration/assignment/run attribution; human approvals/waivers; issue.updated observer; scheduled jobs/polling;52-task delegation pagination; authentication/private entity denial; timeout/cancel/crash/retry/concurrency; restart persistence and namespace migration; global prefix recovery. Use scripts/acceptance/production-*.mjs and execution-host.mjs. Prefix was untouched; disposable-copy recovery checks were not rerun.

Managed skills remain declaration-only. Provider-driven autonomous staffing, remote Workcell backends, browser credential reuse and live Watchdog routing are not claimed workflows. No Windows live-host qualification is claimed.

## Blocker/workaround reassessment
Fresh tag identity establishes unchanged released code. Exact-tag references and original limitations are in the [November25 inventory](COMPATIBILITY_SWEEP_2026_11_25.md#blocker-and-workaround-inventory). No replacement capability was newly executed.

| Item | Disposition |
|---|---|
| Scoped name@version installer | Retain separate --version; PR12745 open/unmerged. CLI retest blocked. |
| Global prefix | Retain isolated HOME plus PAPERCLIP_HOME; preserve recovery backup. |
| Added capabilities on upgrade | Retain administrator non-purge reinstall. |
| Minimum host/SDK | Keep minimum2026.1012.0 and pinned1117; no upgrade needed. |
| RPC/runtime budget | Retain30-second host/27-second plugin bound and durable jobs. |
| Namespace | Retain plugin_kujo_evidence_c15d42de56 and additive migrations. |
| Private entities/workspaces | Retain guards; new rooted-read/authority hardening needs public regression. |
| Run-detail mount | Still absent in unchanged official target; older fork repair is not released support. |
| Default task UI | Retain inline taskDetailView; Classic required for issue tab; project tab supported. |
| Preview/context bounds | Retain bounds, staleness checks and copied selection; no native replacement. |
| Private storage/platforms | Retain0700 storage and platform admission; new Windows cleanup not locally live-qualified. |
| Dispatch retention/recovery/provider scope | Retain20-parent/offline/general-recovery limits. |
| Delegation | Retain bounded pagination and100-recent-run disclaimer; host query/snapshot limits unchanged. |
| Managed-cloud installation | Retain self-hosted/npm scope. |
| Skill storage | Declaration-only; external body migration unverified. |

## Reproduction and rollback
After recovering several GiB or provisioning a disposable test volume, rerun npm run verify on canonical main with a compatible Kujo binary. Independently qualify the unpublished Eval change with its actual candidate runtime. Preserve local main when reconciling branches.

Run admission, core, broad, accountability, events, install, default/Classic UI and assurance packs on official1117. Explicit without-containers mode must report partial; full Workcell needs local Docker and an existing immutable image. Re-run run-tab/prefix probes. Prioritize rooted context reads, bounded artifact/process collection, post-preparation authorization and Windows cleanup. No failed assertions were weakened or removed.

No new release or migration is applied this week. For any persistent1106→1117 deployment, back up matching database, external storage, configuration and master key.1117 skill conversion establishes a rollback floor; never run1106 on converted1117 state or enrolled remote workspaces. Restore matching pre-upgrade DB/storage together. Shared deployment still needs authorization.

The report is committed remotely because local writes are unreliable. Original local main remains intentionally divergent. Final commit/PR, remote checks and Strata receipt are recorded in the handoff. No new product defect was established. SignalBox: no captures warranted for unchanged findings or transient capacity failures.
