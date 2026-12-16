import assert from "node:assert/strict";
import { readJobDiagnostics } from "./job-diagnostics.mjs";

/** Deterministic fixture-only comparison; never relaxes the host scope guard. */
export async function qualifyJobScope({ call, action, prepare, accept, status, checks, json, waitUntil }) {
  const job = (await call("/plugins/kujolang.paperclip/jobs")).data.find(row => row.jobKey === "queued-execution-fixture");
  assert.ok(job);
  const finishJob = async trigger => {
    assert.ok(trigger.runId && trigger.jobId === job.id);
    let observed;
    await waitUntil(async () => {
      observed = (await call(`/plugins/kujolang.paperclip/jobs/${job.id}/runs?limit=5`)).data.find(row => row.id === trigger.runId);
      return observed && ["succeeded", "failed", "cancelled"].includes(observed.status);
    }, 30_000);
    return observed;
  };
  const enqueue = async name => {
    const request = await prepare(name); await accept(request);
    assert.equal((await action("enqueue", { id: request.id })).data.state, "pending");
    return request;
  };
  const control = await enqueue("scope-control");
  const first = await finishJob((await call(`/plugins/kujolang.paperclip/jobs/${job.id}/trigger`, { method: "POST", body: {} })).data);
  if (first.status !== "succeeded") {
    const diagnostic = (await action("scope-diagnostic")).data;
    const error = new Error("Quiescent queue control job did not succeed");
    error.safeDiagnostic = { ...(await readJobDiagnostics(call, job)), phase: "job-scope-control", controlSucceeded: false,
      invocationScopeDeniedCount: diagnostic.invocationScopeDenied, rpcCode: diagnostic.invocationScopeDenied > 0 ? -32005 : null };
    throw error;
  }
  assert.equal((await status(control.id)).state, "succeeded");
  checks.push("job-scope control: approved queue completes when only public scheduler metadata is polled");
  const concurrent = await enqueue("scope-overlap");
  const before = (await action("scope-diagnostic")).data;
  const held = action("hold-scope");
  held.catch(() => {});
  let second;
  try {
    await waitUntil(async () => (await action("scope-diagnostic")).data.scopeHoldActive === true);
    second = await finishJob((await call(`/plugins/kujolang.paperclip/jobs/${job.id}/trigger`, { method: "POST", body: {} })).data);
    assert.equal((await action("scope-diagnostic")).data.scopeHoldActive, true, "Job must finish while the controlled company scope is still held");
  } finally { await action("release-scope"); await held; }
  const after = (await action("scope-diagnostic")).data;
  const receipt = await status(concurrent.id);
  const denied = after.invocationScopeDenied - before.invocationScopeDenied;
  const diagnostic = { phase: "job-scope-overlap", controlSucceeded: true, jobRunStatus: second.status,
    state: receipt.state, invocationScopeDeniedCount: denied, rpcCode: denied > 0 ? -32005 : null };
  await json("job-scope.json", diagnostic);
  if (denied > 0 || second.status !== "succeeded" || receipt.state !== "succeeded") {
    const error = new Error("Company action overlap prevents an independently approved background job");
    error.safeDiagnostic = diagnostic;
    throw error;
  }
  checks.push("job-scope overlap: independently approved queue completes while an authenticated company action remains active");
}
