import assert from "node:assert/strict";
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
  try {
    runId = (await call(`/agents/${agent.id}/heartbeat/invoke`, { method: "POST", status: 202, body: { reason: "connection_qualification" } })).data.id;
    assert.ok(runId);
    // Invoke acknowledges queued work; the released gateway admits running runs only.
    await waitUntil(async () => (await call(`/heartbeat-runs/${runId}`)).data.status === "running", 30_000);
    const issue = (await call(`/companies/${companyId}/issues`, { method: "POST", status: 201, body: { title: "Connection scope fixture", projectId, status: "backlog" } })).data;
    await call(`/issues/${issue.id}/checkout`, { method: "POST", token, runId, body: { agentId: agent.id, expectedStatuses: ["backlog"] } });
    const listed = async () => (await call("/plugins/tools", { token, runId })).data;
    const execute = async (status = 200) => (await call("/plugins/tools/execute", { method: "POST", token, runId, status, body: {
      tool: name, parameters: { scope: "issue", issueId: issue.id }, runContext: { companyId, projectId, agentId: agent.id, runId },
    } })).data;
    assert.equal((await listed()).some(tool => tool.name === name), false);
    assert.equal((await execute(404)).reasonCode, "tool_not_found");
    outcomes.push("uninstalled connection hides tool and authenticated execution returns404 tool_not_found");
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
    outcomes.push("explicit fixture activation enables scoped read through real agent route");
    try {
      await configure(allIds.filter(id => id !== entry.id));
      await waitUntil(async () => !(await listed()).some(tool => tool.name === name), 30_000);
      const off = await execute(403);
      assert.equal(off.decision, "deny");
      outcomes.push("Off hides tool and denies authenticated execution");
      await configure(allIds.filter(id => id !== entry.id), [entry.id]);
      await waitUntil(async () => (await listed()).some(tool => tool.name === name), 30_000);
      const approval = await execute(403);
      assert.equal(approval.decision, "require_approval");
      assert.ok(approval.invocationId);
      outcomes.push("Ask-first exposes tool but requires approval without executing it");
    } finally {
      await configure(allIds);
    }
    await waitUntil(async () => (await listed()).some(tool => tool.name === name), 30_000);
    assert.equal((await execute()).result.error, undefined);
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
  outcomes.push("restart retains one active connection and one company install; helper preserves existing access");
  checks.push(...outcomes.map(outcome => `connections: ${outcome}`));
  await json("connections.json", { schemaVersion: 1, hostVersion, connectionId, outcomes, scope: "Disposable no-auth plugin connection; actual agent public tool route; no approval executed and no external effects" });
}
