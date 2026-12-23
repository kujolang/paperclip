/** Opt-in live host qualification. Never connects to an existing Paperclip instance. */
import assert from "node:assert/strict";
import { readJobDiagnostics } from "./job-diagnostics.mjs";
import { spawn, execFileSync } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import { once } from "node:events";
import { access, cp, copyFile, mkdir, mkdtemp, open, readFile, readdir, realpath, symlink, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { setTimeout as delay } from "node:timers/promises";
import { build } from "esbuild";
import { buildRuntimeSupervisor } from "../build-runtime-supervisor.mjs";

const production = process.env.KUJO_ACCEPTANCE_PRODUCTION === "1";
const serveAssuranceUi = process.env.KUJO_ACCEPTANCE_PACK === "assurance";
const browserQualification = process.env.KUJO_ACCEPTANCE_PACK === "ui";
if (browserQualification && !production) throw new Error("Browser qualification requires production mode");
const repo = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const packageDirectory = process.env.KUJO_ACCEPTANCE_PACKAGE_DIRECTORY ? await realpath(process.env.KUJO_ACCEPTANCE_PACKAGE_DIRECTORY) : null;
if (packageDirectory && !production) throw new Error("Packaged acceptance requires production mode");
const npmHostArg = process.env.KUJO_ACCEPTANCE_NPM_HOST;
const hostArg = npmHostArg || process.env.KUJO_ACCEPTANCE_HOST;
if (!hostArg) throw new Error("Set KUJO_ACCEPTANCE_NPM_HOST to an npm installation prefix, or KUJO_ACCEPTANCE_HOST to a prepared source checkout; no existing server URL is accepted.");
const host = await realpath(hostArg);
const node = process.env.KUJO_ACCEPTANCE_NODE || process.execPath;
const loader = npmHostArg ? null : join(host, "cli/node_modules/tsx/dist/loader.mjs");
const hostEntry = await realpath(npmHostArg ? join(host, "node_modules/@paperclipai/server/dist/index.js") : join(host, "server/src/index.ts"));
const npmHostPackage = npmHostArg ? JSON.parse(await readFile(join(host, "node_modules/@paperclipai/server/package.json"), "utf8")) : null;
if (npmHostPackage) assert.equal(npmHostPackage.name, "@paperclipai/server");
const baselineHostArg = process.env.KUJO_ACCEPTANCE_BASELINE_NPM_HOST;
if (baselineHostArg && (!npmHostArg || !production)) throw new Error("Host migration rehearsal requires production mode and two npm host prefixes");
const baselineHost = baselineHostArg ? await realpath(baselineHostArg) : null;
const baselineEntry = baselineHost ? await realpath(join(baselineHost, "node_modules/@paperclipai/server/dist/index.js")) : null;
const baselinePackage = baselineHost ? JSON.parse(await readFile(join(baselineHost, "node_modules/@paperclipai/server/package.json"), "utf8")) : null;
if (baselinePackage) {
  assert.equal(baselinePackage.name, "@paperclipai/server");
  assert.notEqual(baselinePackage.version, npmHostPackage.version, "Migration rehearsal must cross host versions");
  await access(baselineEntry);
}
let activeHostEntry = baselineEntry ?? hostEntry;
await Promise.all([...(loader ? [access(loader)] : []), access(hostEntry), access(join(repo, "node_modules/esbuild"))]);
const packageDependencies = process.env.KUJO_ACCEPTANCE_PACKAGE_DEPENDENCIES ? await realpath(process.env.KUJO_ACCEPTANCE_PACKAGE_DEPENDENCIES) : join(repo, "node_modules");
// mkdtemp guarantees a new instance; never reuse a caller-selected database/config.
const root = await mkdtemp(join(tmpdir(), "kujo-execution-host-"));
await import("node:fs/promises").then(({ chmod }) => chmod(root, 0o700));
const fixture = join(root, "plugin");
const checks = [];
let child;
let log;
let stopping;
let cookie = "";
const evidence = { schemaVersion: 1, fixture: production ? "production Kujo workflows" : "isolated authenticated execution and host admission", startedAt: new Date().toISOString(),
  ...(npmHostPackage ? { hostPackage: { name: npmHostPackage.name, version: npmHostPackage.version, entrySha256: createHash("sha256").update(await readFile(hostEntry)).digest("hex") } } : { hostCommit: execFileSync("git", ["-C", host, "rev-parse", "HEAD"], { encoding: "utf8" }).trim() }),
  pluginCommit: execFileSync("git", ["-C", repo, "rev-parse", "HEAD"], { encoding: "utf8" }).trim(), checks };
if (browserQualification || serveAssuranceUi) {
  // The server package version alone cannot identify a locally rebuilt UI.
  // Record the actual static entry bytes used by this isolated host.
  const uiIndex = npmHostArg ? join(dirname(hostEntry), "../ui-dist/index.html") : join(host, "ui/dist/index.html");
  evidence.uiIndexSha256 = createHash("sha256").update(await readFile(uiIndex)).digest("hex");
}
async function port() {
  const server = createServer();
  server.listen(0, "127.0.0.1"); await once(server, "listening");
  const value = server.address().port;
  await new Promise((ok, fail) => server.close(error => error ? fail(error) : ok()));
  return value;
}
const httpPort = await port();
let dbPort = await port();
while (dbPort === httpPort) dbPort = await port();
const base = `http://127.0.0.1:${httpPort}`;
async function json(file, value) { await writeFile(join(root, file), JSON.stringify(value, null, 2) + "\n", { mode: 0o600 }); }
async function call(route, { method = "GET", body, status = 200, session = cookie, token, runId } = {}) {
  const headers = { "Content-Type": "application/json", Origin: base };
  if (token) headers.Authorization = `Bearer ${token}`;
  else if (session) headers.Cookie = session;
  if (runId) headers["X-Paperclip-Run-Id"] = runId;
  const response = await fetch(`${base}/api${route}`, { method, headers, ...(body === undefined ? {} : { body: JSON.stringify(body) }), signal: AbortSignal.timeout(45_000), redirect: "error" });
  // Auth response bodies and Set-Cookie are never written to evidence or logs.
  assert.equal(response.status, status, `${method} ${route}: unexpected HTTP status`);
  const data = await response.json();
  return { data, cookies: response.headers.getSetCookie().map(value => value.split(";", 1)[0]).join("; ") };
}
const env = Object.fromEntries(["PATH", "HOME", "USER", "LOGNAME", "TMPDIR", "TEMP", "TMP", "SystemRoot"].filter(key => process.env[key]).map(key => [key, process.env[key]]));
Object.assign(env, { HOME: join(root, "home"), PAPERCLIP_CONFIG: join(root, "config.json"), PAPERCLIP_HOME: join(root, "home"), PAPERCLIP_INSTANCE_ID: "acceptance",
  PAPERCLIP_DEPLOYMENT_MODE: "authenticated", PAPERCLIP_DEPLOYMENT_EXPOSURE: "private", PAPERCLIP_AUTH_BASE_URL_MODE: "explicit", PAPERCLIP_AUTH_PUBLIC_BASE_URL: base,
  PAPERCLIP_MIGRATION_AUTO_APPLY: "true", PAPERCLIP_MIGRATION_PROMPT: "never", PAPERCLIP_TELEMETRY_DISABLED: "1",
  // Company STOP/resume qualification needs the host's native restart recovery.
  // This pack owns only local process agents; no provider agents are installed.
  HEARTBEAT_SCHEDULER_ENABLED: String(process.env.KUJO_ACCEPTANCE_PACK === "connections"),
  PAPERCLIP_ANNOUNCEMENTS_ENABLED: "false", HOST: "127.0.0.1", PORT: String(httpPort), SERVE_UI: String(browserQualification || serveAssuranceUi),
  BETTER_AUTH_SECRET: randomBytes(32).toString("hex"), PAPERCLIP_AGENT_JWT_SECRET: randomBytes(32).toString("hex") });
function stop() {
  stopping ??= stopOwned().finally(() => { stopping = undefined; });
  return stopping;
}
async function stopOwned() {
  if (!child) return;
  const processToStop = child;
  const closed = once(processToStop, "close");
  if (processToStop.exitCode === null && processToStop.signalCode === null) {
    processToStop.kill("SIGTERM");
    let timeout;
    try {
      await Promise.race([closed, new Promise((_, reject) => { timeout = setTimeout(() => reject(new Error("Owned host did not stop gracefully; inspect private server.log")), 30_000); })]);
    } finally { clearTimeout(timeout); }
  }
  child = undefined;
  await log?.close(); log = undefined;
}
// Interactive interruption must not abandon this harness's server/database.
for (const [signal, exitCode] of [["SIGINT", 130], ["SIGTERM", 143]]) process.once(signal, () => {
  void (async () => {
    evidence.status = "interrupted";
    try { await stop(); evidence.hostStopped = true; }
    catch { evidence.hostStopped = false; }
    evidence.finishedAt = new Date().toISOString();
    await json("result.json", evidence);
    process.exit(exitCode);
  })();
});
async function start() {
  log = await open(join(root, "server.log"), "a", 0o600);
  // Both modes run the host in this exact child PID, without a CLI wrapper.
  child = spawn(node, loader ? ["--import", pathToFileURL(loader).href, activeHostEntry] : [activeHostEntry], { cwd: root, env, stdio: ["ignore", log.fd, log.fd] });
  let launchError;
  child.on("error", error => { launchError = error; });
  const deadline = Date.now() + 120_000;
  while (Date.now() < deadline) {
    if (launchError) throw launchError;
    if (child.exitCode !== null || child.signalCode !== null) throw new Error("Owned host exited; inspect private server.log");
    try {
      const health = (await call("/health", { session: "" })).data;
      assert.equal(health.deploymentMode, "authenticated");
      assert.equal(health.deploymentExposure, "private");
      return;
    } catch { await delay(250); }
  }
  throw new Error("Owned host startup timed out; inspect private server.log");
}
async function waitUntil(check, timeout = 15_000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) { if (await check()) return; await delay(100); }
  throw new Error("Acceptance condition timed out");
}
async function observeHostVersion() {
  // Authenticated hosts deliberately omit version from anonymous health responses.
  const health = (await call("/health")).data;
  const expected = activeHostEntry === baselineEntry ? baselinePackage?.version : npmHostPackage?.version;
  if (expected) assert.equal(health.version, expected, "Authenticated health must match the installed host");
  evidence.observedHostVersions ??= [];
  if (typeof health.version === "string" && !evidence.observedHostVersions.includes(health.version)) evidence.observedHostVersions.push(health.version);
  return health.version;
}
try {
  await mkdir(join(fixture, "dist"), { recursive: true });
  await mkdir(join(fixture, "migrations"));
  await mkdir(join(root, "workspace"));
  execFileSync("git", ["-c", "init.templateDir=", "init", "--quiet", join(root, "workspace")], {
    env: { PATH: process.env.PATH, SYSTEMROOT: process.env.SYSTEMROOT, GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: process.platform === "win32" ? "NUL" : "/dev/null" },
  });
  await writeFile(join(root, "workspace", "answer.json"), '{"answer":42}');
  await writeFile(join(root, "workspace", "eval.json"), JSON.stringify({ name: "Host-owned Eval admission", tests: [
    { name: "answer", check: "json_value_equals", params: { path: "answer.json", json_path: "answer", expected: 42 } },
  ] }));
  if (packageDirectory) {
    assert.equal(JSON.parse(await readFile(join(packageDirectory, "package.json"), "utf8")).name, "@kujolang/paperclip");
    await cp(packageDirectory, fixture, { recursive: true });
    await symlink(packageDependencies, join(fixture, "node_modules"), process.platform === "win32" ? "junction" : "dir");
    evidence.package = { mode: process.env.KUJO_ACCEPTANCE_PACKAGE_DEPENDENCIES ? "npm-installed local archive with separately installed dependencies" : "extracted npm archive with existing pinned runtime dependencies", version: JSON.parse(await readFile(join(fixture, "package.json"), "utf8")).version,
      workerSha256: createHash("sha256").update(await readFile(join(fixture, "dist/worker.js"))).digest("hex"),
      manifestSha256: createHash("sha256").update(await readFile(join(fixture, "dist/manifest.js"))).digest("hex") };
  } else {
  await symlink(join(repo, "bundled"), join(fixture, "bundled"), process.platform === "win32" ? "junction" : "dir");
  await symlink(join(repo, "examples"), join(fixture, "examples"), process.platform === "win32" ? "junction" : "dir");
  await symlink(join(repo, "node_modules"), join(fixture, "node_modules"), process.platform === "win32" ? "junction" : "dir");
  await writeFile(join(fixture, "package.json"), JSON.stringify({ name: "@kujolang/approval-acceptance-fixture", version: "0.0.0", private: true, type: "module",
    optionalDependencies: JSON.parse(await readFile(join(repo, "package.json"), "utf8")).optionalDependencies,
    paperclipPlugin: { manifest: "./dist/manifest.js", worker: "./dist/worker.js" } }));
  for (const file of await readdir(join(repo, "migrations"))) if (file.endsWith(".sql")) await copyFile(join(repo, "migrations", file), join(fixture, "migrations", file));
  await build({ entryPoints: { worker: join(repo, production ? "src/worker.ts" : "tests/host/execution-worker.ts"), manifest: join(repo, production ? "src/manifest.ts" : "tests/host/execution-manifest.ts") }, outdir: join(fixture, "dist"), bundle: true, platform: "node", format: "esm", packages: "external" });
  await buildRuntimeSupervisor(join(fixture, "dist/runtime-supervisor.js"));
  if (production) await symlink(join(repo, "dist/ui"), join(fixture, "dist/ui"), process.platform === "win32" ? "junction" : "dir");
  }
  await json("config.json", { $meta: { version: 1, updatedAt: new Date().toISOString(), source: "doctor" },
    database: { mode: "embedded-postgres", embeddedPostgresDataDir: join(root, "db"), embeddedPostgresPort: dbPort, backup: { enabled: false, dir: join(root, "backups") } },
    logging: { mode: "file", logDir: join(root, "logs") }, server: { deploymentMode: "authenticated", exposure: "private", bind: "loopback", host: "127.0.0.1", port: httpPort, serveUi: browserQualification || serveAssuranceUi },
    auth: { baseUrlMode: "explicit", publicBaseUrl: base, disableSignUp: false }, storage: { provider: "local_disk", localDisk: { baseDir: join(root, "storage") } },
    secrets: { provider: "local_encrypted", strictMode: false, localEncrypted: { keyFilePath: join(root, "secrets/master.key") } }, telemetry: { enabled: false }, updates: { checkEnabled: false } });
  console.log(`Isolated acceptance evidence: ${root}`);
  await start();
  const signup = await call("/auth/sign-up/email", { method: "POST", session: "", body: { name: "Acceptance test board user", email: "kujo-acceptance@example.test", password: randomBytes(32).toString("hex") } });
  cookie = signup.cookies; assert.ok(cookie);
  const userId = signup.data.user.id;
  await call("/bootstrap/claim", { method: "POST", body: {} });
  await observeHostVersion();
  const companyId = (await call("/companies", { method: "POST", status: 201, body: { name: "Kujo execution acceptance" } })).data.id;
  const projectId = (await call(`/companies/${companyId}/projects`, { method: "POST", status: 201, body: { name: "Fixed-program fixture" } })).data.id;
  await call(`/projects/${projectId}/workspaces`, { method: "POST", status: 201, body: { name: "Isolated fixture", cwd: join(root, "workspace"), isPrimary: true } });
  const issueId = (await call(`/companies/${companyId}/issues`, { method: "POST", status: 201, body: { title: "Verify authenticated execution", projectId, status: "backlog" } })).data.id;
  const previousPackage = process.env.KUJO_ACCEPTANCE_PREVIOUS_PACKAGE;
  if (previousPackage) {
    assert.ok(production && packageDirectory, "Upgrade qualification requires a packaged production target");
    const previous = await realpath(previousPackage);
    const previousManifest = JSON.parse(await readFile(join(previous, "package.json"), "utf8"));
    assert.equal(previousManifest.name, "@kujolang/paperclip");
    assert.match(previousManifest.version, /^\d+\.\d+\.\d+$/, "Previous plugin must identify its actual stable version");
    const upgradeFixture = join(root, "upgrade-plugin");
    await cp(previous, upgradeFixture, { recursive: true });
    await symlink(resolve(previous, "../.."), join(upgradeFixture, "node_modules"));
    const initial = (await call("/plugins/install", { method: "POST", body: { packageName: upgradeFixture, isLocalPath: true } })).data;
    assert.equal(initial.status, "ready");
    assert.equal(initial.version, previousManifest.version);
    const target = { entityType: "issue", entityId: issueId };
    const captured = (await call("/plugins/kujolang.paperclip/bridge/action", { method: "POST", body: { companyId, key: "capture-failure", params: { ...target, title: "Retained before 0.2 upgrade", command: "fixture-check", exitCode: 1, log: "Upgrade evidence fixture" } } })).data;
    const legacyId = captured.data?.failureEvidenceId ?? captured.result?.failureEvidenceId ?? captured.failureEvidenceId;
    assert.ok(legacyId, "Published previous plugin must retain real evidence before upgrading");
    // Reinstall is the documented public installation/upgrade command. The
    // official host's upgrade endpoint rejects added capabilities, so exercise
    // the explicit data-preserving administrator reinstall path and preserve the same plugin ID.
    await call("/plugins/kujolang.paperclip?purge=false", { method: "DELETE" });
    const upgraded = (await call("/plugins/install", { method: "POST", body: { packageName: fixture, isLocalPath: true } })).data;
    assert.equal(upgraded.status, "ready");
    assert.equal(upgraded.id, initial.id, "Upgrade must retain the original plugin identity and state");
    const detail = async () => (await call("/plugins/kujolang.paperclip/bridge/data", { method: "POST", body: { companyId, key: "detail", params: target } })).data;
    assert.ok(JSON.stringify(await detail()).includes(legacyId), "Legacy failure evidence must survive the upgrade");
    await stop(); await start();
    await waitUntil(async () => { try { return JSON.stringify(await detail()).includes(legacyId); } catch { return false; } }, 30_000);
    assert.ok(JSON.stringify(await detail()).includes(legacyId), "Migrated evidence must survive a further host restart");
    checks.push(`previous plugin ${previousManifest.version} evidence survives packaged upgrade, capability admission and full host restart`);
    evidence.upgrade = { from: previousManifest.version, to: evidence.package.version, legacyEvidenceRetained: true };
  } else {
    const installed = (await call("/plugins/install", { method: "POST", body: { packageName: fixture, isLocalPath: true } })).data;
    assert.equal(installed.status, "ready");
    checks.push("fresh authenticated instance and local worker installation");
  }
  if (baselinePackage) {
    const target = { entityType: "issue", entityId: issueId };
    const captured = (await call("/plugins/kujolang.paperclip/bridge/action", { method: "POST", body: { companyId, key: "capture-failure", params: { ...target, title: "Host migration sentinel", command: "offline-fixture", exitCode: 1, log: "Retain this evidence across host migrations" } } })).data;
    const retainedId = captured.data?.failureEvidenceId;
    assert.ok(retainedId, "Baseline host must store real plugin evidence");
    assert.ok(evidence.observedHostVersions.includes(baselinePackage.version), "Baseline health must report its installed version");
    await stop();
    // The entire state is task-owned and offline; copy only after PostgreSQL stops.
    await assert.rejects(access(join(root, "db", "postmaster.pid")), { code: "ENOENT" });
    await cp(join(root, "db"), join(root, "pre-upgrade-db"), { recursive: true });
    activeHostEntry = hostEntry;
    await start();
    await observeHostVersion();
    assert.ok(evidence.observedHostVersions.includes(npmHostPackage.version), "Target health must report its installed version");
    const retained = async () => (await call("/plugins/kujolang.paperclip/bridge/data", { method: "POST", body: { companyId, key: "detail", params: target } })).data;
    await waitUntil(async () => { try { return JSON.stringify(await retained()).includes(retainedId); } catch { return false; } }, 30_000);
    const { ensureFixturePluginConnection } = await import("./plugin-connection.mjs");
    const migratedConnection = await ensureFixturePluginConnection({ call, companyId, hostVersion: await observeHostVersion(), waitUntil, requireExisting: true });
    if (migratedConnection.applicable) {
      assert.equal(migratedConnection.connection.status, "active");
      const installs = (await call(`/tool-connections/${migratedConnection.connection.id}/installs`)).data.installs;
      assert.equal(installs.filter(install => install.targetType === "company" && install.targetId === companyId).length, 1);
      evidence.hostConnectionMigration = { connectionId: migratedConnection.connection.id, existingConnectionPreserved: true, companyInstallCount: 1 };
      checks.push("host migration creates the legacy plugin company connection without fixture activation or permission repair");
    }
    await stop(); await start();
    await waitUntil(async () => { try { return JSON.stringify(await retained()).includes(retainedId); } catch { return false; } }, 30_000);
    evidence.hostUpgrade = { from: baselinePackage.version, to: npmHostPackage.version, offlineBackup: "pre-upgrade-db", evidenceRetained: true };
    checks.push("official host upgrade preserves company/project/issue identity, login session and plugin evidence through migrations and another restart");
  }
  if (production) {
    // Use observed authenticated health for source and npm hosts alike. Never
    // infer connection behavior from a missing endpoint or package directory.
    const hostVersion = await observeHostVersion();
    const { ensureFixturePluginConnection } = await import("./plugin-connection.mjs");
    if (process.env.KUJO_ACCEPTANCE_PACK === "connections") {
      assert.equal(Boolean(baselinePackage), false, "Fresh connection negatives and seeded migration use separate fixtures");
      const { qualifyProductionConnections } = await import("./production-connections.mjs");
      await qualifyProductionConnections({ call, companyId, projectId, root, node, hostVersion, checks, json, stop, start, waitUntil });
    } else {
      const connection = await ensureFixturePluginConnection({ call, companyId, hostVersion, waitUntil, allowCreate: !baselinePackage, requireExisting: Boolean(baselinePackage) });
      if (connection.applicable) evidence.pluginConnection = { id: connection.connection.id, created: connection.created, scope: "disposable company" };
    }
    if (process.env.KUJO_ACCEPTANCE_PACK === "events") {
      const { qualifyProductionEvents } = await import("./production-events.mjs");
      await qualifyProductionEvents({ call, companyId, projectId, issueId, root, checks, json, stop, start, waitUntil });
    }
    if (process.env.KUJO_ACCEPTANCE_PACK === "assurance") {
      const { qualifyAssurance } = await import("./production-assurance.mjs");
      await qualifyAssurance({ call, companyId, projectId, issueId, root, node, base, cookie, checks, json, stop, start, waitUntil });
    }
    if (process.env.KUJO_ACCEPTANCE_PACK === "accountability") {
      const { qualifyAccountability } = await import("./production-accountability.mjs");
      await qualifyAccountability({ call, companyId, projectId, issueId, root, node, checks, json, stop, start, waitUntil });
    }
    if (process.env.KUJO_ACCEPTANCE_PACK === "install") {
      const { qualifyProductionInstall } = await import("./production-install.mjs");
      await qualifyProductionInstall({ call, companyId, root, host, node, base, checks, json });
    }
    if (browserQualification) {
      const { qualifyProductionUi } = await import("./production-ui.mjs");
      await qualifyProductionUi({ call, companyId, projectId, issueId, root, base, cookie, checks, waitUntil });
    }
    if (!process.env.KUJO_ACCEPTANCE_PACK || process.env.KUJO_ACCEPTANCE_PACK === "core") {
      const { qualifyProductionCore } = await import("./production-core.mjs");
      await qualifyProductionCore({ call, companyId, projectId, issueId, root, node, checks, json, stop, start, waitUntil });
    }
    if (!["core", "ui", "install", "accountability", "assurance", "events", "connections"].includes(process.env.KUJO_ACCEPTANCE_PACK)) {
    if (!["workflows", "knowledge"].includes(process.env.KUJO_ACCEPTANCE_PACK)) {
    const { qualifyProductionEvaluation } = await import("./production-eval.mjs");
    await qualifyProductionEvaluation({ call, companyId, projectId, issueId, userId, root, node, checks, json, stop, start, waitUntil });
    const { qualifyProductionPackages } = await import("./production-packages.mjs");
    await qualifyProductionPackages({ call, companyId, projectId, root, checks, json, stop, start, waitUntil });
    const { qualifyProductionSource } = await import("./production-source.mjs");
    await qualifyProductionSource({ call, companyId, projectId, issueId, root, node, checks, json, stop, start, waitUntil });
    const { qualifyProductionStarters } = await import("./production-starters.mjs");
    await qualifyProductionStarters({ call, companyId, projectId, issueId, root, node, checks, json, stop, start, waitUntil });
    }
    if (process.env.KUJO_ACCEPTANCE_PACK !== "knowledge") {
      const { qualifyProductionWorkflows } = await import("./production-workflows.mjs");
      await qualifyProductionWorkflows({ call, companyId, root, checks, json, stop, start, waitUntil });
    }
    if (process.env.KUJO_ACCEPTANCE_PACK !== "workflows") {
      const { qualifyProductionKnowledge } = await import("./production-knowledge.mjs");
      await qualifyProductionKnowledge({ call, companyId, projectId, root, checks, json, stop, start, waitUntil });
    }
    }
  } else {
  const bridge = "/plugins/kujolang.paperclip/bridge/action";
  const action = async (key, params, options = {}) => (await call(bridge, { method: "POST", body: { companyId, key: `${key}-fixture`, params: { issueId, ...params } }, ...options })).data;
  const prepare = async (submissionId, mode = "complete") => (await action("prepare", { submissionId, mode })).data;
  const status = async id => (await action("status", { id })).data;
  const accept = async (record, options = {}) => (await call(`/issues/${issueId}/interactions/${record.interactionId}/accept`, { method: "POST", body: {}, ...options })).data;
  if (process.env.KUJO_ACCEPTANCE_PACK === "job-scope") {
    // Background company access is admitted only for explicitly configured
    // companies. Match the normal admission pack's public configuration step.
    await call("/plugins/kujolang.paperclip/config", { method: "POST", body: { companyId, configJson: {} } });
    await waitUntil(async () => { try { return typeof (await action("scope-diagnostic")).data.invocationScopeDenied === "number"; } catch { return false; } });
    checks.push("job-scope fixture company explicitly configured through the public administrator API");
    const { qualifyJobScope } = await import("./job-scope.mjs");
    await qualifyJobScope({ call, action, prepare, accept, status, checks, json, waitUntil });
  } else {
  const pending = await prepare("approval"); assert.equal(pending.state, "pending");
  assert.equal((await prepare("approval")).id, pending.id);
  const cards = (await call(`/issues/${issueId}/interactions`)).data;
  assert.equal(cards.filter(card => card.idempotencyKey === `kujo.execution:${pending.id}`).length, 1);
  await action("start", { id: pending.id }, { status: 401, session: "" });
  assert.match((await action("start", { id: pending.id }, { status: 502 })).message, /human approval/);
  checks.push("duplicate prepare reconciles one card; unauthenticated and unapproved start denied");
  const outsider = await call("/auth/sign-up/email", { method: "POST", session: "", body: { name: "Unrelated test user", email: "kujo-outsider@example.test", password: randomBytes(32).toString("hex") } });
  assert.ok(outsider.cookies);
  await action("start", { id: pending.id }, { status: 403, session: outsider.cookies });
  await accept(pending, { status: 404, session: outsider.cookies });
  checks.push("authenticated nonmember cannot approve or start another company's request");
  const agent = (await call(`/companies/${companyId}/agents`, { method: "POST", status: 201, body: { name: "Untrusted acceptance agent", role: "ceo", adapterType: "process", adapterConfig: { command: node, args: ["--version"] } } })).data;
  const key = (await call(`/agents/${agent.id}/keys`, { method: "POST", status: 201, body: { name: "Disposable acceptance key" } })).data;
  const token = key.token || key.key; assert.equal(typeof token, "string");
  try {
    const run = (await call(`/agents/${agent.id}/heartbeat/invoke`, { method: "POST", status: 202, body: { reason: "approval_actor_acceptance_fixture", idempotencyKey: `acceptance-${agent.id}` } })).data;
    assert.ok(run.id);
    const denied = await accept(pending, { status: 403, token, runId: run.id });
    assert.equal(denied.code, "interaction_human_only");
    assert.match((await action("start", { id: pending.id }, { status: 502, token })).message, /human approval/);
    const forged = (await call(bridge, { method: "POST", status: 502, token, body: { companyId, key: "prepare-fixture", params: { issueId, submissionId: "forged" }, actorContext: { type: "user", userId, companyId } } })).data;
    assert.match(forged.message, /Authenticated board user/);
  } finally { await call(`/agents/${agent.id}/keys/${key.id}`, { method: "DELETE", body: {} }); }
  checks.push("agent with real host run attribution cannot accept human-only card or forge board identity");
  const otherCompany = (await call("/companies", { method: "POST", status: 201, body: { name: "Other acceptance tenant" } })).data.id;
  for (const operation of ["status", "start", "cancel"]) {
    const denied = (await call(bridge, { method: "POST", status: 502, body: { companyId: otherCompany, key: `${operation}-fixture`, params: { issueId, id: pending.id } } })).data;
    assert.match(denied.message, /company|not found/);
  }
  checks.push("cross-company status, start and cancel denied even for shared administrator");
  await accept(pending);
  const succeeded = (await action("start", { id: pending.id })).data;
  assert.equal(succeeded.state, "succeeded"); assert.equal(succeeded.approvedBy, userId);
  assert.equal(succeeded.result.exitCode, 0); assert.match(succeeded.result.stdout, /authenticated host fixture completed/);
  assert.deepEqual((await action("start", { id: pending.id })).data, succeeded);
  checks.push("host-recorded board acceptance authorizes native Kujo; terminal replay immutable");
  const nativeReceipts = [];
  for (const mode of ["eval", "eval-fail"]) {
    const native = await prepare(`canonical-${mode}`, mode);
    await accept(native);
    const receipt = (await action("start", { id: native.id })).data;
    assert.equal(receipt.state, mode === "eval" ? "succeeded" : "failed");
    assert.equal(receipt.approvedBy, userId);
    assert.equal(receipt.result.sourceKind, "native");
    assert.equal(receipt.result.classification, mode === "eval" ? "passed" : "failed");
    assert.equal(receipt.result.definitionDigest, receipt.request.plan.definitionDigest);
    assert.deepEqual((await action("start", { id: native.id })).data, receipt);
    nativeReceipts.push(receipt);
  }
  checks.push("host-approved canonical Eval retains native pass/fail receipts without replay");
  assert.match((await action("inspect-host-eval", { suite: "eval.json" }, { status: 502 })).message, /disabled/);
  const saveConfig = async configJson => call("/plugins/kujolang.paperclip/config", { method: "POST", body: { companyId, configJson } });
  await saveConfig({ features: { execution: true }, capabilityProfile: "ship" });
  await waitUntil(async () => { try { return (await action("inspect-host-eval", { suite: "eval.json" })).data.coverage.complete; } catch { return false; } });
  const hostRequest = (await action("prepare-host-eval", { suite: "eval.json", submissionId: "host-workspace" })).data;
  assert.match(hostRequest.request.plan.preview, /json_value_equals/);
  await accept(hostRequest);
  const hostReceipt = (await action("start-host-eval", { id: hostRequest.id })).data;
  assert.equal(hostReceipt.state, "succeeded"); assert.equal(hostReceipt.result.classification, "passed");
  assert.equal(hostReceipt.result.coverage.copied, 2);
  checks.push("company-configured host workspace capture, review preview and approved native execution");
  const changed = (await action("prepare-host-eval", { suite: "eval.json", submissionId: "host-changed" })).data;
  await accept(changed); await writeFile(join(root, "workspace", "answer.json"), '{"answer":41}');
  assert.equal((await action("start-host-eval", { id: changed.id })).data.state, "stale");
  await writeFile(join(root, "workspace", "answer.json"), '{"answer":42}');
  const revoked = (await action("prepare-host-eval", { suite: "eval.json", submissionId: "host-revoked" })).data;
  await saveConfig({ features: { execution: false } });
  assert.match((await action("start-host-eval", { id: revoked.id }, { status: 502 })).message, /disabled/);
  assert.equal((await action("cancel-host-eval", { id: revoked.id })).data.state, "cancelled");
  await saveConfig({ features: { execution: true }, capabilityProfile: "ship" });
  checks.push("changed host inputs invalidate approval; disabled execution still permits scoped cancellation");
  const cancelled = await prepare("cancel-before-accept");
  assert.equal((await action("cancel", { id: cancelled.id })).data.state, "cancelled");
  await accept(cancelled);
  assert.equal((await action("start", { id: cancelled.id })).data.state, "cancelled");
  checks.push("late acceptance cannot undo durable cancellation");
  const slow = await prepare("cancel-running", "slow"); await accept(slow);
  const running = action("start", { id: slow.id });
  // Observe both outcomes even when a parallel assertion fails.
  running.catch(() => {});
  await waitUntil(async () => (await status(slow.id)).state === "running");
  await delay(500);
  const cancelledRunning = (await action("cancel", { id: slow.id })).data;
  assert.equal(cancelledRunning.state, "cancelled");
  assert.equal((await running).data.state, "cancelled");
  assert.equal((await action("start", { id: slow.id })).data.state, "cancelled");
  checks.push("concurrent worker cancellation stops running native fixture and remains final");
  const crash = await prepare("crash-supervised", "supervised"); await accept(crash);
  const crashExecutionStartedAt = Date.now();
  const crashing = action("start", { id: crash.id }, { status: 502 }); crashing.catch(() => {});
  const heartbeat = join(root, "workspace/supervisor-heartbeat");
  await waitUntil(async () => (await readFile(heartbeat, "utf8").catch(() => "")) !== "");
  const beforeCrash = await readFile(heartbeat, "utf8");
  await waitUntil(async () => await readFile(heartbeat, "utf8") !== beforeCrash);
  await action("crash", {});
  await crashing;
  await delay(2000);
  const stoppedHeartbeat = await readFile(heartbeat, "utf8"); await delay(500);
  assert.equal(await readFile(heartbeat, "utf8"), stoppedHeartbeat);
  assert.ok(Date.now() - crashExecutionStartedAt < 10_000, "Crash containment must be observed before the native 15-second deadline");
  await waitUntil(async () => { try { return (await status(crash.id)).state === "uncertain"; } catch { return false; } });
  assert.equal((await action("start", { id: crash.id })).data.state, "uncertain");
  assert.equal(await readFile(heartbeat, "utf8"), stoppedHeartbeat);
  checks.push("abrupt authenticated worker crash stops native heartbeat before its deadline; lost observation remains uncertain and cannot replay");
  const restartPending = await prepare("restart-pending");
  const beforeReinstall = (await call("/plugins/kujolang.paperclip")).data;
  await call("/plugins/kujolang.paperclip?purge=false", { method: "DELETE" });
  // Uninstalled is distinct from disabled in current hosts; restore through the
  // documented non-purge reinstall path, not the enable endpoint.
  const reinstalled = (await call("/plugins/install", { method: "POST", body: { packageName: fixture, isLocalPath: true } })).data;
  assert.equal(reinstalled.id, beforeReinstall.id);
  assert.equal(reinstalled.status, "ready");
  assert.equal((await status(restartPending.id)).state, "pending");
  assert.deepEqual(await status(succeeded.id), succeeded);
  checks.push("non-purge reinstall preserves plugin identity, pending approval and terminal receipt");
  await stop(); await start();
  await waitUntil(async () => { try { return (await status(restartPending.id)).state === "pending"; } catch { return false; } });
  assert.deepEqual(await status(succeeded.id), succeeded);
  assert.equal((await status(slow.id)).state, "cancelled");
  assert.equal((await status(crash.id)).state, "uncertain");
  assert.equal(await readFile(heartbeat, "utf8"), stoppedHeartbeat);
  for (const receipt of nativeReceipts) assert.deepEqual(await status(receipt.id), receipt);
  await accept(restartPending);
  assert.equal((await action("start", { id: restartPending.id })).data.state, "succeeded");
  checks.push("full authenticated host/database restart preserves session, pending card, cancellation and terminal result");
  assert.deepEqual((await action("status-host-eval", { id: hostReceipt.id })).data, hostReceipt);
  const queued = await prepare("queued-after-rpc");
  await action("enqueue", { id: queued.id }, { status: 401, session: "" });
  await action("enqueue", { id: queued.id }, { status: 403, session: outsider.cookies });
  assert.match((await action("enqueue", { id: queued.id }, { status: 502 })).message, /human approval/);
  await accept(queued);
  await action("enqueue", { id: queued.id, starter: { kind: "human", id: "forged" } }, { status: 502 });
  const submitted = (await action("enqueue", { id: queued.id })).data;
  assert.equal(submitted.state, "pending"); assert.ok(submitted.startRequestedAt);
  assert.deepEqual(submitted.startRequester, { kind: "human", id: userId });
  const cancelledQueue = await prepare("queued-cancelled"); await accept(cancelledQueue);
  await action("enqueue", { id: cancelledQueue.id }); await action("cancel", { id: cancelledQueue.id });
  await stop(); await start();
  await waitUntil(async () => { try { return (await status(queued.id)).startRequestedAt === submitted.startRequestedAt; } catch { return false; } });
  const jobs = (await call("/plugins/kujolang.paperclip/jobs")).data;
  const job = jobs.find(item => item.jobKey === "queued-execution-fixture"); assert.ok(job);
  const queueTrigger = (await call(`/plugins/kujolang.paperclip/jobs/${job.id}/trigger`, { method: "POST", body: {} })).data;
  checks.push("queued start intent and scheduled job registration survive full host/database restart");
  let queuedReceipt;
  try {
    await waitUntil(async () => {
      queuedReceipt = await status(queued.id);
      return !["preparing", "pending", "running", "cancel_requested"].includes(queuedReceipt.state);
    });
    assert.equal(queuedReceipt.state, "succeeded", "Queued fixture must succeed");
  } catch (error) {
    error.safeDiagnostic = { ...(await readJobDiagnostics(call, job, queueTrigger)), phase: "admission-queued-start", state: queuedReceipt?.state ?? null,
      diagnostic: typeof queuedReceipt?.diagnostic === "string" && /^[A-Za-z0-9_.:-]{1,100}$/.test(queuedReceipt.diagnostic) ? queuedReceipt.diagnostic : null,
      classification: queuedReceipt?.result?.classification ?? null, nativeExitCode: queuedReceipt?.result?.exitCode ?? null, hasResult: !!queuedReceipt?.result };
    throw error;
  }
  assert.equal((await status(cancelledQueue.id)).state, "cancelled");
  await json("queued-receipt.json", queuedReceipt);
  checks.push("explicit authenticated queue survives host/database restart; independent host job executes with fresh company scope and skips cancelled work");
  const capacityRequests = [];
  for (let index = 0; index < 20; index++) capacityRequests.push(await prepare(`capacity-${index}`));
  assert.match((await action("prepare", { submissionId: "capacity-overflow" }, { status: 502 })).message, /capacity/);
  assert.equal((await action("list", {})).data.filter(record => ["preparing", "pending", "running", "cancel_requested"].includes(record.state)).length, 20);
  for (const request of capacityRequests) await action("cancel", { id: request.id });
  const recovered = await prepare("capacity-recovered"); assert.equal(recovered.state, "pending");
  await action("cancel", { id: recovered.id });
  checks.push("real PostgreSQL enforces twenty active request slots and releases cancelled capacity");
  const runCapacity = [];
  for (let index = 0; index < 3; index++) { const request = await prepare(`run-capacity-${index}`, "slow"); await accept(request); runCapacity.push(request); }
  const runningCapacity = [];
  for (const request of runCapacity.slice(0, 2)) {
    const task = action("start", { id: request.id }); task.catch(() => {}); runningCapacity.push(task);
    await waitUntil(async () => (await status(request.id)).state === "running");
  }
  assert.equal((await action("start", { id: runCapacity[2].id })).data.state, "pending");
  for (const request of runCapacity) await action("cancel", { id: request.id });
  await Promise.all(runningCapacity);
  checks.push("real PostgreSQL admits two running owners and keeps a third approved request pending");
  await json("receipts.json", { hostReceipt, succeeded, nativeReceipts, cancelled: await status(slow.id), afterRestart: await status(restartPending.id) });
  }
  }
  const partialAssurance = process.env.KUJO_ACCEPTANCE_PACK === "assurance" && process.env.KUJO_ACCEPTANCE_ASSURANCE_MODE === "without-containers";
  evidence.status = partialAssurance ? "partial" : "passed";
  if (partialAssurance) evidence.blocked = ["Workcell execution/recovery and container implementation agent were explicitly excluded; see assurance.json"];
} catch (error) {
  evidence.status = "failed";
  // Error bodies may contain credentials; store only the assertion/operation message.
  evidence.failure = String(error.message).slice(0, 1000);
  evidence.failureLocations = [...String(error.stack ?? "").matchAll(/scripts\/acceptance\/([a-z0-9-]+\.mjs:\d+:\d+)/g)].map(match => match[1]);
  // Accept only fixed diagnostic fields and code-shaped values; never payloads.
  const allowed = new Set(["phase", "kind", "label", "state", "diagnostic", "classification", "nativeExitCode", "hasResult", "stage", "code", "jobStatus", "expected", "diagnosticCode", "exitCode", "durationMs", "history", "stdoutBytes", "stderrBytes", "nativeStatus", "nativeTimedOut", "nativeCancelled", "artifactCount", "jobDiagnosticStatus", "jobStatus", "jobRunCount", "jobRunStatus", "jobTrigger", "jobDurationMs", "jobErrorClass", "jobErrorSha256", "triggerReturnedRun", "controlSucceeded", "invocationScopeDeniedCount", "rpcCode"]);
  const safe = value => Object.fromEntries(Object.entries(value ?? {}).filter(([key, item]) => allowed.has(key) && (typeof item === "boolean" || (typeof item === "number" && Number.isSafeInteger(item)) || (typeof item === "string" && /^[A-Za-z0-9_.:-]{1,100}$/.test(item)))));
  evidence.safeDiagnostic = safe(error.safeDiagnostic);
  process.exitCode = 1;
} finally {
  try { await stop(); evidence.hostStopped = true; }
  catch (error) { evidence.hostStopped = false; evidence.shutdownError = String(error.message); process.exitCode = 1; }
  evidence.finishedAt = new Date().toISOString();
  await json("result.json", evidence);
  console.log(`${evidence.status}: ${checks.length} checks; result ${join(root, "result.json")}`);
  if (evidence.failure) console.error(evidence.failure);
}
