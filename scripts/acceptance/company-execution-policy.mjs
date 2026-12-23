import assert from "node:assert/strict";

/** Only the disposable acceptance company: never call with an operator company. */
export async function qualifyCompanyExecutionPolicy({ call, companyId, adapterConfig, hostVersion, stop, start, waitUntil, record }) {
  const [year, release] = hostVersion.split(".").map(Number);
  if (year < 2026 || (year === 2026 && release < 1221)) {
    record("company Emergency STOP is not applicable before1221");
    return;
  }
  const status = async () => (await call(`/companies/${companyId}/stop-status`)).data;
  const initial = await status();
  assert.equal(initial.companyId, companyId);
  assert.equal(initial.admissionBlocked, false);
  assert.equal(initial.emergencyStopped, false);
  // A dedicated agent has no prior issue whose recovery could race resume.
  const agent = (await call(`/companies/${companyId}/agents`, { method: "POST", status: 201, body: {
    name: "Emergency STOP qualification", role: "engineer", adapterType: "process", adapterConfig,
  } })).data;
  const agentId = agent.id;
  let runId;
  let stopRequested = false;
  const invoke = async () => {
    const run = (await call(`/agents/${agentId}/heartbeat/invoke`, { method: "POST", status: 202, body: { reason: "execution_policy_fixture" } })).data;
    assert.ok(run.id);
    runId = run.id;
    await waitUntil(async () => (await call(`/heartbeat-runs/${runId}`)).data.status === "running", 30_000);
  };
  try {
    await invoke();
    stopRequested = true;
    await call(`/companies/${companyId}/emergency-stop`, { method: "POST", body: { reason: "Disposable process cancellation qualification" } });
    let proof;
    await waitUntil(async () => { proof = await status(); return proof.verifiedStopped === true; }, 30_000);
    assert.equal(proof.emergencyStopped, true);
    assert.equal(proof.admissionBlocked, true);
    for (const field of ["activeRuns", "queuedRuns", "scheduledRetryRuns", "activeControllerLeases", "liveProviderSandboxes", "activeBrowserSessions"]) assert.equal(proof[field], 0, field);
    assert.deepEqual(proof.unconfirmedLeases, []);
    assert.equal((await call(`/heartbeat-runs/${runId}`)).data.status, "cancelled");
    record("company Emergency STOP cancels the owned process run and returns zero-work stop proof");
    runId = undefined;
    await stop(); await start();
    const retained = await status();
    assert.equal(retained.emergencyStopped, true);
    assert.equal(retained.admissionBlocked, true);
    const denied = (await call(`/agents/${agentId}/heartbeat/invoke`, { method: "POST", status: 409, body: {} })).data;
    assert.equal(denied.error, "Company is not active");
    record("company Emergency STOP persists across restart and denies board invocation with exact409");
    await call(`/companies/${companyId}/emergency-resume`, { method: "POST", body: { reason: "Disposable fixture restoration" } });
    stopRequested = false;
    const resumed = await status();
    assert.equal(resumed.emergencyStopped, false);
    assert.equal(resumed.admissionBlocked, false);
    // Company activation and the agent's inherited hold projection are
    // separate commits. Observe public readiness before invoking once.
    let readiness;
    try {
      await waitUntil(async () => {
        readiness = (await call(`/agents/${agentId}`)).data;
        assert.equal(readiness.companyId, companyId);
        return readiness.lifecycleState === "ready";
      }, 30_000);
    } catch (error) {
      // Fixed public status fields only. Never retain agent configuration,
      // credentials, lifecycle error text, or other response payloads.
      error.safeDiagnostic = {
        phase: "company-resume-ready", state: readiness?.lifecycleState ?? "missing",
        nativeStatus: readiness?.status ?? "missing", diagnostic: readiness?.pauseReason ?? "none",
        code: readiness?.errorReason ?? "none",
      };
      throw error;
    }
    await invoke();
    record("company Emergency STOP records a real process run as cancelled with public zero-work proof, survives restart, rejects board invocation409, and resume admits a new run; plugin jobs are not certified by this native-run policy");
  } finally {
    try {
      if (stopRequested && (await status()).emergencyStopped) await call(`/companies/${companyId}/emergency-resume`, { method: "POST", body: { reason: "Failed fixture cleanup" } });
    } finally {
      if (runId) await call(`/heartbeat-runs/${runId}/cancel`, { method: "POST", body: {} });
    }
  }
}
