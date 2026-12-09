import assert from "node:assert/strict";
import { readJobDiagnostics } from "./job-diagnostics.mjs";
import { chmod, mkdir, readdir } from "node:fs/promises";
import { join } from "node:path";

async function scheduledRunSnapshot(call, job, waitUntil) {
  let runs;
  await waitUntil(async () => {
    runs = (await call(`/plugins/kujolang.paperclip/jobs/${job.id}/runs?limit=100`)).data;
    assert.ok(Array.isArray(runs));
    return !runs.some(run => ["pending", "queued", "running"].includes(run.status));
  }, 330000);
  return new Set(runs.map(run => run.id));
}

export async function waitForQuiescentScheduledRun({ call, job, before, notBefore = 0, waitUntil }) {
  let selectedId, observed;
  await waitUntil(async () => {
    const runs = (await call(`/plugins/kujolang.paperclip/jobs/${job.id}/runs?limit=100`)).data;
    assert.ok(Array.isArray(runs));
    const candidates = runs.filter(run => !before.has(run.id) && Date.parse(run.createdAt) >= notBefore)
      .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
    selectedId ??= candidates[0]?.id;
    observed = candidates.find(run => run.id === selectedId);
    if (!observed) return false;
    assert.equal(observed.trigger, "schedule", "Quiescent Dispatch must use the real cron schedule");
    return ["succeeded", "failed", "cancelled"].includes(observed.status);
  }, 390000);
  assert.equal(observed.status, "succeeded", "Scheduled quiescent diagnostic job must succeed");
  return { trigger: observed.trigger, status: observed.status };
}

export async function qualifyProductionWorkflows({ call, companyId, root, checks, json, stop, start, waitUntil }) {
  const quietValue = process.env.KUJO_ACCEPTANCE_QUIESCENT_HOST_JOBS ?? "0";
  assert.ok(["0", "1"].includes(quietValue), "Unsupported job observation mode");
  const quiescentHostJobs = quietValue === "1";
  const jobObservationMode = quiescentHostJobs ? "quiescent-host-jobs-diagnostic" : "concurrent-polling";
  const scheduledObservations = [];
  checks.push(`Dispatch job observation: ${jobObservationMode}${quiescentHostJobs ? "; real schedule with no concurrent plugin polling; production background compatibility not qualified" : ""}`);
  let job, initialRuns;
  const route = "/plugins/kujolang.paperclip/bridge/action";
  const issueId = (await call(`/companies/${companyId}/issues`, { method: "POST", status: 201, body: { title: "Projectless Dispatch workflow", status: "backlog" } })).data.id;
  const action = async (operation, params = {}, options = {}) => (await call(route, { method: "POST", body: { companyId, key: "manage-kujo-workflow", params: { issueId, operation, ...params } }, ...options })).data;
  await call("/plugins/kujolang.paperclip/config", { method: "POST", body: { companyId, configJson: { capabilityProfile: "build", features: { workflows: true } } } });
  const folder = join(root, "workflow-state"); await mkdir(folder, { mode: 0o700 }); await chmod(folder, 0o700);
  await call(`/plugins/kujolang.paperclip/companies/${companyId}/local-folders/workflow-state`, { method: "PUT", body: { path: folder, access: "readWrite" } });
  const prepare = async submissionId => (await action("prepare", { template: "approval-handoff", topic: "Authenticated host workflow", submissionId })).data;
  const accept = record => call(`/issues/${issueId}/interactions/${record.interactionId}/accept`, { method: "POST", body: {} });
  await waitUntil(async () => { try { return !!(await action("inspect", { template: "approval-handoff", topic: "Review" })).data.plan; } catch { return false; } });
  const pending = await prepare("initial"); assert.equal(pending.state, "pending"); assert.equal((await prepare("initial")).id, pending.id);
  assert.equal(pending.plan.projectId, null); assert.equal(pending.plan.workspaceId, null); assert.equal(pending.plan.timeoutMs, 120000);
  assert.deepEqual(await readdir(folder), []);
  await action("start", { id: pending.id }, { status: 502 });
  await accept(pending);
  if (quiescentHostJobs) {
    job = (await call("/plugins/kujolang.paperclip/jobs")).data.find(item => item.jobKey === "dispatch-workflows");
    assert.ok(job);
    initialRuns = await scheduledRunSnapshot(call, job, waitUntil);
  }
  assert.equal((await action("start", { id: pending.id })).data.state, "pending");
  checks.push("Dispatch rejects unapproved start, reconciles duplicate preparation and retains explicit human-approved queued intent");
  // Submitted intent, not an in-memory callback, must survive a full restart.
  await stop(); const restartedAt = Date.now(); await start();
  await waitUntil(async () => { try { job = (await call("/plugins/kujolang.paperclip/jobs")).data.find(item => item.jobKey === "dispatch-workflows"); return !!job; } catch { return false; } });
  checks.push("Dispatch host job registration survives full host/database restart");
  // Exercise the production schedule itself, including post-restart registration.
  const requireSucceeded = async (result, phase) => {
    if (result.state === "succeeded") return;
    const error = new Error("Queued Dispatch did not succeed");
    error.safeDiagnostic = { ...(await readJobDiagnostics(call, job)), phase, state: result.state, diagnostic: typeof result.diagnostic === "string" && /^[A-Za-z0-9_.:-]{1,100}$/.test(result.diagnostic) ? result.diagnostic : null, classification: result.result?.classification ?? null, nativeExitCode: result.result?.exitCode ?? null, hasResult: !!result.result };
    throw error;
  };
  let result;
  try {
  if (quiescentHostJobs) {
    scheduledObservations.push(await waitForQuiescentScheduledRun({ call, job, before: initialRuns, notBefore: restartedAt, waitUntil }));
    result = (await action("status", { id: pending.id })).data;
    assert.ok(Date.parse(result.finishedAt) >= restartedAt, "Queued workflow must actually finish after restart");
  } else {
  await waitUntil(async () => { try { result = (await action("status", { id: pending.id })).data; return !["preparing", "pending", "running", "cancel_requested"].includes(result.state); } catch { return false; } }, 210000);
  }
  } catch (error) {
    error.safeDiagnostic = { ...(await readJobDiagnostics(call, job)), phase: "dispatch-start-poll", state: result?.state ?? null, hasResult: !!result?.result };
    throw error;
  }
  await requireSucceeded(result, "dispatch-start");
  const paused = (await action("observe", { id: pending.id })).data; assert.equal(paused.control.run_status, "paused");
  const decision = (await action("decide", { id: pending.id, decision: "approve", response: "Reviewed native checkpoint", submissionId: "decision" })).data;
  const reviewedDecision = JSON.parse(decision.plan.preview).command.decision;
  assert.equal(reviewedDecision.actor.type, "human"); assert.equal(reviewedDecision.expected_state_revision, paused.control.state_revision);
  assert.equal(decision.plan.workflow.command, undefined);
  await accept(decision);
  const decisionRuns = quiescentHostJobs ? await scheduledRunSnapshot(call, job, waitUntil) : null;
  await action("start", { id: decision.id });
  // Exercise the production schedule itself, including post-restart registration.
  if (quiescentHostJobs) {
    scheduledObservations.push(await waitForQuiescentScheduledRun({ call, job, before: decisionRuns, waitUntil }));
    result = (await action("status", { id: decision.id })).data;
  } else {
  await waitUntil(async () => { result = (await action("status", { id: decision.id })).data; return !["preparing", "pending", "running", "cancel_requested"].includes(result.state); }, 210000);
  }
  await requireSucceeded(result, "dispatch-decision");
  assert.equal(result.abilityReceipt.handler_id, "kujo.paperclip.workflow.host");
  assert.equal(result.history.status, "retained");
  const exported = (await call(route, { method: "POST", body: { companyId, key: "export-evidence", params: { entityType: "issue", entityId: issueId, evidenceId: result.history.outcomeId } } })).data.data;
  assert.equal(exported.parent.status, "retained");
  assert.equal(exported.payload.planEvidence.digest, exported.parent.receipt.digest);
  assert.deepEqual(exported.payload.abilityReceipt, result.abilityReceipt);
  assert.equal(exported.parent.payload.plan.workflow.command, undefined);
  const decisionObserved = (await action("observe", { id: decision.id })).data;
  assert.equal(decisionObserved.status, "decision-observed");
  assert.equal(decisionObserved.decisionReceipt.match, "exact");
  assert.equal(decisionObserved.decisionReceipt.decision_status, "applied");
  assert.equal((await action("status", { id: decision.id })).data.state, "succeeded");
  const completed = (await action("observe", { id: pending.id })).data; assert.equal(completed.control.run_status, "completed");
  await stop(); await start();
  await waitUntil(async () => { try { return (await action("status", { id: decision.id })).data.state === "succeeded"; } catch { return false; } });
  assert.equal((await action("observe", { id: pending.id })).data.control.run_status, "completed");
  const cancelled = await prepare("cancelled"); await action("cancel", { id: cancelled.id }); assert.equal((await action("status", { id: cancelled.id })).data.state, "cancelled");
  const disabledPending = await prepare("disabled");
  await call("/plugins/kujolang.paperclip/config", { method: "POST", body: { companyId, configJson: { capabilityProfile: "build", features: { workflows: false } } } });
  await waitUntil(async () => { try { return !(await action("status", { id: decision.id })).data.plan; } catch { return false; } });
  await action("inspect", { template: "approval-handoff", topic: "Disabled" }, { status: 502 });
  assert.equal((await action("cancel", { id: disabledPending.id })).data.state, "cancelled");
  const other = (await call("/companies", { method: "POST", status: 201, body: { name: "Unrelated workflow tenant" } })).data.id;
  await action("status", {}, { status: 502, body: { companyId: other, key: "manage-kujo-workflow", params: { operation: "status", issueId, id: decision.id } } });
  checks.push("workflow linked history exports preserve canonical receipts without raw commands; disabled recovery and cancellation remain available and foreign tenant reads fail");
  checks.push("production workflow job executes a projectless human-approved start after full host/database restart; native checkpoint requires a separate exact-revision human confirmation and explicit queued decision");
  checks.push("completed workflow and canonical host receipt survive another restart; cancelled pending start does not execute");
  await json("workflow-journey-proof.json", { companyId, issueId, initial: pending.id, decision: decision.id, jobObservationMode, productionBackgroundCompatibility: quiescentHostJobs ? "not-qualified" : undefined, scheduledObservations, paused, completed, decisionObserved, receipt: result.abilityReceipt });
}
