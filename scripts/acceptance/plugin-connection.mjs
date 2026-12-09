import assert from "node:assert/strict";
import manifest from "../../dist/manifest.js";

export function requiresPluginConnection(hostVersion) {
  assert.match(hostVersion, /^\d{4}\.\d+\.\d+$/, "Explicit stable host version is required for connection qualification");
  const [year, release] = hostVersion.split(".").map(Number);
  return year > 2026 || (year === 2026 && release >= 1202);
}

export async function findPluginConnections({ call, companyId }) {
  const { data } = await call(`/companies/${companyId}/tools/connections`);
  assert.ok(Array.isArray(data.connections));
  return data.connections.filter(connection => connection.transport === "plugin"
    && connection.config?.legacyPluginTools === true
    && connection.config?.sourceTemplateKey === `plugin-${Buffer.from(manifest.id).toString("hex")}-default`
    && connection.status !== "archived");
}

/** Only for disposable, explicitly approved acceptance companies. Never resets existing access. */
export async function ensureFixturePluginConnection({ call, companyId, hostVersion, waitUntil, allowCreate = false, requireExisting = false }) {
  if (!requiresPluginConnection(hostVersion)) return { applicable: false };
  let app;
  await waitUntil(async () => {
    const { data } = await call(`/companies/${companyId}/tools/gallery`);
    assert.ok(Array.isArray(data.pluginApps), "Target host must expose plugin connector definitions");
    app = data.pluginApps.find(candidate => candidate.plugin?.pluginKey === manifest.id && candidate.plugin?.legacyTools === true);
    return Boolean(app);
  }, 30_000);
  assert.equal(app.methods.find(method => method.key === "default")?.auth, "none");
  let existing = await findPluginConnections({ call, companyId });
  if (requireExisting && existing.length === 0) {
    await waitUntil(async () => {
      existing = await findPluginConnections({ call, companyId });
      return existing.length > 0;
    }, 30_000);
  }
  assert.ok(existing.length <= 1, "Duplicate Kujo fixture connections");
  if (existing.length) return { applicable: true, created: false, connection: existing[0] };
  assert.equal(requireExisting, false, "Migration failed to preserve legacy plugin access; do not repair it in qualification");
  assert.equal(allowCreate, true, "Fresh fixture company connection requires explicit test authorization");
  const { data: connected } = await call(`/companies/${companyId}/tools/apps/connect`, {
    method: "POST", status: 201, body: { galleryKey: app.slug, connectionMethodKey: "default" },
  });
  assert.ok(connected.connectionId);
  let catalog;
  await waitUntil(async () => {
    catalog = (await call(`/tool-connections/${connected.connectionId}/catalog`)).data.catalog;
    assert.ok(Array.isArray(catalog));
    return catalog.length === manifest.tools.length;
  }, 30_000);
  assert.deepEqual(catalog.map(entry => entry.toolName).sort(), manifest.tools.map(tool => tool.name).sort());
  const { data: finished } = await call(`/companies/${companyId}/tools/apps/${connected.connectionId}/finish`, {
    method: "POST", body: { enabledCatalogEntryIds: catalog.map(entry => entry.id), askFirstCatalogEntryIds: [], access: "all_agents" },
  });
  assert.equal(finished.connection.id, connected.connectionId);
  assert.equal(finished.connection.status, "active");
  return { applicable: true, created: true, connection: finished.connection, catalog };
}
