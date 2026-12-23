import { qualifyCompanyExecutionPolicy } from "./company-execution-policy.mjs";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { ensureFixturePluginConnection, findPluginConnections, requiresPluginConnection } from "./plugin-connection.mjs";

/** Real public agent route, disposable company, no OAuth or external tools. Run before auto-activation. */
export async function qualifyProductionConnections({ call, companyId, projectId, root, node, hostVersion, checks, json, stop, start, waitUntil }) {
  assert.equal(requiresPluginConnection(hostVersion), true, "Connection pack requires host >=2026.1202.0");
  assert.equal((await findPluginConnections({ call, companyId })).length, 0, "Connection pack requires a fresh unactivated fixture");
  await writeFile(join(root, "connection-agent.mjs"), "setTimeout(() => {}, 600000);\n");
  const agent = (await call(`/companies/${companyId}/agents`, { method: "POST", status: 201, body: {
    name: "Connection qualification", role: "ceo", adapterType: "process", adapterConfig: { command: node, args: [join(root, "connection-agent.mjs")] },
  } })).data;
  const key = (await call(`/agents/${agent.id}/keys`, { method: "POST", status: 201, body: { name: "Disposable connection qualification" } })).data;
  const token = key.token || key.key;
  assert.ok(token);
  const name = "kujolang.paperclip:list-evidence";
  let runId;
  let connectionId;
  const outcomes = [];
  const record = outcome => { outcomes.push(outcome); checks.push(`connections: ${outcome}`); };
  try {
    const issue = (await call(`/companies/${companyId}/issues`, { method: "POST", status: 201, body: { title: "Connection scope fixture", projectId, assigneeAgentId: agent.id, status: "backlog" } })).data;
    // Invoke forwards payload; wake-queue derives stored issue scope from it.
    runId = (await call(`/agents/${agent.id}/heartbeat/invoke`, { method: "POST", status: 202, body: { reason: "connection_qualification", payload: { issueId: issue.id, projectId } } })).data.id;
    assert.ok(runId);
    // Invoke acknowledges queued work; the released gateway admits running runs only.
    await waitUntil(async () => (await call(`/heartbeat-runs/${runId}`)).data.status === "running", 30_000);
    await call(`/issues/${issue.id}/checkout`, { method: "POST", token, runId, body: { agentId: agent.id, expectedStatuses: ["backlog", "todo", "in_progress"] } });
    const listed = async () => (await call("/plugins/tools", { token, runId })).data;
    const execute = async (status = 200) => (await call("/plugins/tools/execute", { method: "POST", token, runId, status, body: {
      tool: name, parameters: { scope: "issue", issueId: issue.id }, runContext: { companyId, projectId, agentId: agent.id, runId },
    } })).data;
    assert.equal((await listed()).some(tool => tool.name === name), false);
    assert.equal((await execute(404)).reasonCode, "tool_not_found");
    record("uninstalled connection hides tool and authenticated execution returns404 tool_not_found");
    const activation = await ensureFixturePluginConnection({ call, companyId, hostVersion, waitUntil, allowCreate: true });
    assert.equal(activation.created, true);
    connectionId = activation.connection.id;
    const allIds = activation.catalog.map(entry => entry.id);
    const entry = activation.catalog.find(candidate => candidate.toolName === "list-evidence");
    assert.ok(entry);
    const configure = async (enabledCatalogEntryIds, askFirstCatalogEntryIds = []) => call(`/companies/${companyId}/tools/apps/${connectionId}/finish`, {
      method: "POST", body: { enabledCatalogEntryIds, askFirstCatalogEntryIds, access: "all_agents" },
    });
    await waitUntil(async () => (await listed()).some(tool => tool.name === name), 30_000);
    const result = (await execute()).result;
    assert.equal(result.error, undefined);
    assert.ok(result.data);
    assert.ok(Array.isArray(result.data.records));
    record("explicit fixture activation enables scoped read through real agent route");
    // The legacy route validates scope before entering the gateway; these
    // denials have exact error messages, not gateway reasonCode fields.
    const deniedContexts = [
      [{ companyId: randomUUID() }, "Agent key cannot access another company"],
      [{ agentId: randomUUID() }, '"runContext.agentId" does not belong to "runContext.companyId"'],
      [{ runId: randomUUID() }, '"runContext.runId" does not belong to "runContext.companyId"'],
      [{ projectId: randomUUID() }, '"runContext.projectId" does not belong to "runContext.companyId"'],
    ];
    for (const [overrides, reason] of deniedContexts) {
      const denied = (await call("/plugins/tools/execute", { method: "POST", token, runId, status: 403, body: {
        tool: name, parameters: { scope: "issue", issueId: issue.id },
        runContext: { companyId, projectId, agentId: agent.id, runId, ...overrides },
      } })).data;
      assert.equal(denied.error, reason);
    }
    record("public plugin route rejects foreign company and nonexistent agent, run and project with exact403 errors");
    try {
      await configure(allIds.filter(id => id !== entry.id));
      await waitUntil(async () => !(await listed()).some(tool => tool.name === name), 30_000);
      const off = await execute(403);
      assert.equal(off.decision, "deny");
      record("Off hides tool and denies authenticated execution");
      await configure(allIds.filter(id => id !== entry.id), [entry.id]);
      await waitUntil(async () => (await listed()).some(tool => tool.name === name), 30_000);
      // Approval creation throws409 before generic403 policy denial. Reject
      // approval_path_missing and unrelated conflicts, rather than accepting409.
      const approval = await execute(409);
      assert.equal(approval.reasonCode, "approval_required");
      assert.ok(approval.invocationId);
      assert.ok(approval.actionRequestId);
      assert.ok(approval.interactionId);
      assert.equal(approval.issueId, issue.id);
      assert.equal(approval.tool, name);
      record("Ask-first exposes tool but returns409 approval_required with scoped approval card and invocation IDs");
    } finally {
      await configure(allIds);
    }
    await waitUntil(async () => (await listed()).some(tool => tool.name === name), 30_000);
    assert.equal((await execute()).result.error, undefined);
    // A legitimate project ID cannot be grafted onto a projectless issue.
    // This exercises the released1214 null-project guard through public APIs.
    await call(`/heartbeat-runs/${runId}/cancel`, { method: "POST", body: {} });
    const projectless = (await call(`/companies/${companyId}/issues`, { method: "POST", status: 201, body: {
      title: "Projectless connection scope fixture", assigneeAgentId: agent.id, status: "backlog",
    } })).data;
    assert.equal(projectless.projectId, null);
    runId = (await call(`/agents/${agent.id}/heartbeat/invoke`, { method: "POST", status: 202, body: {
      reason: "projectless_connection_qualification", payload: { issueId: projectless.id },
    } })).data.id;
    await waitUntil(async () => (await call(`/heartbeat-runs/${runId}`)).data.status === "running", 30_000);
    await call(`/issues/${projectless.id}/checkout`, { method: "POST", token, runId, body: {
      agentId: agent.id, expectedStatuses: ["backlog", "todo", "in_progress"],
    } });
    // Issue evidence requires a project in Kujo; run evidence is the
    // supported projectless positive control and still uses the bound issue.
    const projectlessBody = { tool: name, parameters: { scope: "run" },
      runContext: { companyId, agentId: agent.id, runId } };
    const mismatched = (await call("/plugins/tools/execute", { method: "POST", token, runId, status: 403,
      body: { ...projectlessBody, runContext: { ...projectlessBody.runContext, projectId } },
    })).data;
    assert.equal(mismatched.reasonCode, "run_context_mismatch");
    const allowedProjectless = (await call("/plugins/tools/execute", { method: "POST", token, runId, body: projectlessBody })).data;
    assert.equal(allowedProjectless.result.error, undefined);
    assert.ok(Array.isArray(allowedProjectless.result.data.records));
    record("projectless issue rejects an injected same-company project; authentic run evidence accepts projectless context");
  } finally {
    try { if (runId) await call(`/heartbeat-runs/${runId}/cancel`, { method: "POST", body: {} }); }
    finally { await call(`/agents/${agent.id}/keys/${key.id}`, { method: "DELETE" }); }
  }
  await stop(); await start();
  let rows;
  await waitUntil(async () => { rows = await findPluginConnections({ call, companyId }); return rows.length === 1 && rows[0].status === "active"; }, 30_000);
  assert.equal(rows[0].id, connectionId);
  const retained = await ensureFixturePluginConnection({ call, companyId, hostVersion, waitUntil, requireExisting: true });
  assert.equal(retained.created, false);
  assert.equal(retained.connection.id, connectionId);
  const installs = (await call(`/tool-connections/${connectionId}/installs`)).data.installs;
  assert.equal(installs.filter(install => install.targetType === "company" && install.targetId === companyId).length, 1);
  record("restart retains one active connection and one company install; helper preserves existing access");
  // Official headless API is only a fixture credential issuer. Reuse our owned
  // agent; this does not add a Kujo operation or qualify process JWT expiry.
  const expiring = (await call(`/companies/${companyId}/agents/connect`, { method: "POST", status: 201,
    body: { name: "Connection qualification", ttlSec: 8 } })).data;
  assert.ok(expiring.key?.id);
  try {
    assert.equal(expiring.agentId, agent.id);
    assert.equal(typeof expiring.key.token, "string");
    const expiresAt = Date.parse(expiring.key.expiresAt);
    assert.ok(Number.isFinite(expiresAt) && expiresAt > Date.now() && expiresAt <= Date.now() + 10000);
    const available = (await call("/plugins/tools", { token: expiring.key.token })).data;
    assert.ok(Array.isArray(available));
    assert.ok(available.some(tool => tool.name === name), "Live host-issued key must discover the installed Kujo tool");
    await waitUntil(async () => Date.now() >= expiresAt + 100, 15000);
    await call("/plugins/tools", { token: expiring.key.token, status: 401 });
    record("official host-issued short-lived agent key discovers Kujo before expiry and receives401 afterward; process JWT expiry is not separately qualified");
  } finally {
    await call(`/agents/${expiring.agentId}/keys/${expiring.key.id}`, { method: "DELETE" });
  }
  await qualifyCompanyExecutionPolicy({ call, companyId, adapterConfig: { command: node, args: [join(root, "connection-agent.mjs")] }, hostVersion, stop, start, waitUntil, record });
  await json("connections.json", { schemaVersion: 1, hostVersion, connectionId, outcomes, scope: "Disposable no-auth plugin connection; actual agent public tool route; no approval executed and no external effects" });
}
