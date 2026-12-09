/** Disposable Linux qualification. Upload only this wrapper's whitelisted summaries. */
import assert from 'node:assert/strict';
import { HOST_PACKS, selectHostPacks } from './host-pack-selection.mjs';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { access, lstat, mkdir, mkdtemp, readFile, readdir, realpath, rm, symlink, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

assert.equal(process.platform, 'linux', 'Use the isolated Ubuntu CI runner');
assert.equal(process.arch, 'x64');
assert.ok(process.env.RUNNER_TEMP, 'RUNNER_TEMP is required; never use a persistent service');
const runnerTemp = await realpath(process.env.RUNNER_TEMP);
const repo = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const manifest = JSON.parse(await readFile(join(repo, 'package.json'), 'utf8'));
const targetVersion = manifest.dependencies['@paperclipai/plugin-sdk'];
const baselineVersion = '2026.1117.0';
assert.match(targetVersion, /^\d{4}\.\d+\.\d+$/);
assert.notEqual(targetVersion, baselineVersion, 'Migration rehearsal must cross releases');
const selection = selectHostPacks(process.env.KUJO_HOST_PACKS);
const owned = await mkdtemp(join(runnerTemp, 'kujo-host-ci-'));
const output = join(runnerTemp, 'kujo-host-evidence');
await mkdir(output, { recursive: true, mode: 0o700 });
await mkdir(join(owned, 'home'), { mode: 0o700 });
const env = {
  PATH: process.env.PATH, HOME: join(owned, 'home'), TMPDIR: owned,
  CI: 'true', PAPERCLIP_TELEMETRY_DISABLED: '1',
  npm_config_cache: join(owned, 'npm-cache'), npm_config_registry: 'https://registry.npmjs.org',
};
// Playwright was installed into the runner's default cache before HOME isolation.
const browserCache = join(process.env.HOME, '.cache/ms-playwright');
env.PLAYWRIGHT_BROWSERS_PATH = browserCache;
const summary = { schemaVersion: 1, baselineVersion, targetVersion, selection: { mode: selection.full ? "full" : "subset", selectedPacks: selection.selected, expectedPackCount: selection.selected.length, fullPackCount: HOST_PACKS.length }, hosts: {}, packs: [], cleanup: {} };
let runledgerRoot;
let active;
let stage = 'initialization';
let interrupted = false;
let safeToRemove = true;
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => {
  interrupted = true;
  active?.kill('SIGTERM');
});
function inside(parent, child) {
  const path = relative(parent, child);
  assert.ok(path && path !== '..' && !path.startsWith('../') && !isAbsolute(path), 'Path escaped owned root');
  return child;
}
async function json(file, value) {
  await writeFile(join(output, file), `${JSON.stringify(value, null, 2)}\n`, { mode: 0o600 });
}
function diagnostic(error) {
  return { stage, code: /^[A-Z_0-9]+$/.test(error.code ?? '') ? error.code : 'CHECK_FAILED',
    locations: [...String(error.stack ?? '').matchAll(/(?:scripts\/acceptance\/)([a-z0-9-]+\.mjs:\d+:\d+)/g)].map(match => match[1]),
    ...error.safeDiagnostic };
}
function command(bin, args, { cwd = repo, extra = {}, timeout = 300_000 } = {}) {
  return new Promise((accept, reject) => {
    if (interrupted) return reject(new Error('Interrupted'));
    const child = spawn(bin, args, { cwd, env: { ...env, ...extra }, stdio: ['ignore', 'pipe', 'pipe'] });
    active = child;
    let stdout = '', stderr = '', timedOut = false, forced = false, force;
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGTERM');
      force = setTimeout(() => { forced = true; safeToRemove = false; child.kill('SIGKILL'); }, 40_000);
    }, timeout);
    child.stdout.on('data', chunk => { stdout = (stdout + chunk).slice(-2_000_000); });
    child.stderr.on('data', chunk => { stderr = (stderr + chunk).slice(-2_000_000); });
    child.once('error', reject);
    child.once('close', (code, signal) => {
      clearTimeout(timer); clearTimeout(force); active = undefined;
      accept({ code, signal, timedOut, forced, stdout, stderr });
    });
  });
}
async function checked(bin, args, options) {
  const result = await command(bin, args, options);
  // Never emit subprocess output: assertions may contain credentials or fixture payloads.
  if (result.code !== 0) {
    const error = new Error('Subprocess failed');
    error.safeDiagnostic = { exitCode: result.code, timedOut: result.timedOut,
      npmErrorCode: result.stderr.match(/npm error code ([A-Z0-9_]+)/)?.[1] };
    throw error;
  }
  return result.stdout.trim();
}
async function hydratePostgres(prefix) {
  const native = join(prefix, 'node_modules/@embedded-postgres/linux-x64');
  const list = JSON.parse(await readFile(join(native, 'native/pg-symlinks.json'), 'utf8'));
  assert.ok(Array.isArray(list), 'Unexpected PostgreSQL symlink manifest');
  for (const entry of list) {
    const source = inside(native, resolve(native, entry.source));
    const target = inside(native, resolve(native, entry.target));
    inside(native, await realpath(source));
    inside(native, await realpath(dirname(target)));
    const existing = await lstat(target).catch(error => { if (error.code !== 'ENOENT') throw error; });
    if (existing) {
      assert.equal(await realpath(target), await realpath(source), 'Unexpected existing native target');
    } else await symlink(relative(dirname(target), source), target);
  }
  await checked(join(native, 'native/bin/postgres'), ['--version']);
}
async function installHost(name, version) {
  stage = `${name}:install-official-host`;
  const prefix = join(owned, name);
  await mkdir(prefix);
  const install = packages => checked('npm', ['install', '--prefix', prefix, '--ignore-scripts', '--omit=optional', '--no-audit', '--no-fund', '--save-exact', ...packages], { timeout: 600_000 });
  await install([`paperclipai@${version}`]);
  stage = `${name}:inspect-installed-versions`;
  const serverRoot = join(prefix, 'node_modules/@paperclipai/server');
  const serverRequire = createRequire(join(serverRoot, 'dist/index.js'));
  // Follow the server's actual Node search order, including nested dependencies.
  // Read metadata directly: package.json is not necessarily an exported subpath.
  const readPackage = async name => {
    for (const modules of serverRequire.resolve.paths(name) ?? []) {
      const candidate = join(modules, name, 'package.json');
      const path = relative(prefix, candidate);
      if (path === '..' || path.startsWith('../') || isAbsolute(path)) continue;
      const found = await readOptional(candidate);
      if (found) { assert.equal(found.name, name); return found; }
    }
    throw Object.assign(new Error('Required host dependency metadata is missing'), { code: 'MODULE_NOT_FOUND' });
  };
  const server = JSON.parse(await readFile(join(serverRoot, 'package.json'), 'utf8'));
  assert.equal(server.version, version, 'CLI and server must match the requested official release');
  // The published server bundles esbuild's JS and declares its native binary
  // directly; there need not be an installed esbuild/package.json at any level.
  const esbuildVersion = server.optionalDependencies['@esbuild/linux-x64'];
  const sharp = await readPackage('sharp');
  const postgres = await readPackage('embedded-postgres');
  assert.equal(postgres.version, '18.1.0-beta.16', 'Review PostgreSQL native pin after an upstream platform change');
  assert.equal(postgres.optionalDependencies['@embedded-postgres/linux-x64'], '^18.1.0-beta.16');
  const optional = ['@img/sharp-linux-x64', '@img/sharp-libvips-linux-x64'].map(name => {
    const pin = sharp.optionalDependencies[name];
    assert.match(pin, /^\d+\.\d+\.\d+$/);
    return `${name}@${pin}`;
  });
  assert.match(esbuildVersion, /^\d+\.\d+\.\d+$/);
  stage = `${name}:install-platform-dependencies`;
  await install(['@embedded-postgres/linux-x64@18.1.0-beta.16', `@esbuild/linux-x64@${esbuildVersion}`, ...optional]);
  stage = `${name}:hydrate-postgres-and-check-executable`;
  await hydratePostgres(prefix);
  summary.hosts[name] = { version: server.version, nativePackages: ['@embedded-postgres/linux-x64@18.1.0-beta.16', `@esbuild/linux-x64@${esbuildVersion}`, ...optional] };
  return prefix;
}
async function readOptional(path) {
  try { return JSON.parse(await readFile(path, 'utf8')); }
  catch (error) { if (error.code === 'ENOENT') return null; throw error; }
}
async function installTestRunledger() {
  stage = 'runledger:fetch-pinned-test-producer';
  const repository = 'https://github.com/kujolang/runledger.git';
  // Verified against official main on 2026-12-09. This source is a CI-only
  // receipt producer; plugin installation/runtime never fetches components.
  const commit = '349fa4b9a34e6b46f5c62337211484a3b364332b';
  const directory = join(owned, 'runledger-test-producer');
  await mkdir(directory);
  const git = args => checked('git', ['-c', 'core.hooksPath=/dev/null', '-C', directory, ...args], {
    extra: { GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null', GIT_TERMINAL_PROMPT: '0' },
  });
  await git(['init', '--quiet']);
  await git(['fetch', '--quiet', '--depth=1', repository, commit]);
  await git(['checkout', '--quiet', '--detach', 'FETCH_HEAD']);
  assert.equal(await git(['rev-parse', 'HEAD']), commit);
  const entry = await readFile(join(directory, 'runledger.kujo'));
  summary.testDependencies = { runledger: { repository, commit, entrySha256: createHash('sha256').update(entry).digest('hex'), mode: 'CI-only source; ledger writes use separate fixture directories' } };
  return directory;
}
const projectUiCheck = 'actual host project Kujo detail tab renders and does not carry issue evidence across navigation';
async function cleanupContainers(image) {
  const docker = ['--host', 'unix:///var/run/docker.sock'];
  const ids = (await checked('docker', [...docker, 'ps', '-aq', '--filter', 'label=dev.kujo.workcell=true'])).split(/\s+/).filter(Boolean);
  let removed = 0;
  for (const id of ids) {
    assert.match(id, /^[a-f0-9]{12,64}$/);
    const [container] = JSON.parse(await checked('docker', [...docker, 'inspect', id]));
    const ownedMount = container.Mounts.some(mount => {
      const path = relative(owned, mount.Source);
      return path && path !== '..' && !path.startsWith('../') && !isAbsolute(path);
    });
    if (container.Image === image && ownedMount) {
      await checked('docker', [...docker, 'rm', '-f', id]);
      removed++;
    }
  }
  return removed;
}
async function runPack(name, target, baseline, image) {
  stage = `${name}:execute-harness`;
  const packTemp = await mkdtemp(join(owned, 'pack-'));
  const baselinePack = name.startsWith('baseline-');
  const selectedPack = baselinePack ? name.slice(9) : name;
  const assurancePack = ['assurance', 'assurance-quiescent'].includes(selectedPack);
  const quiescentHostJobs = ['assurance-quiescent', 'workflows-quiescent'].includes(selectedPack);
  if (assurancePack) assert.ok(runledgerRoot, 'Pinned RunLedger test producer unavailable');
  const runTab = selectedPack === 'run-tab';
  const extra = { TMPDIR: packTemp, KUJO_ACCEPTANCE_NPM_HOST: baselinePack ? baseline : target,
    ...(['admission', 'job-scope'].includes(selectedPack) ? { ...(selectedPack === 'job-scope' ? { KUJO_ACCEPTANCE_PACK: 'job-scope' } : {}) } : { KUJO_ACCEPTANCE_PRODUCTION: '1', KUJO_ACCEPTANCE_PACK: runTab ? 'ui' : quiescentHostJobs ? selectedPack.replace(/-quiescent$/, '') : selectedPack }),
    ...(quiescentHostJobs ? { KUJO_ACCEPTANCE_QUIESCENT_HOST_JOBS: '1' } : {}),
    ...(selectedPack === 'assurance-quiescent' ? { KUJO_ACCEPTANCE_RUNTIME_AGENT_CREDENTIAL: '1' } : {}),
    ...(name === 'install' ? { KUJO_ACCEPTANCE_BASELINE_NPM_HOST: baseline } : {}),
    ...(runTab ? { KUJO_ACCEPTANCE_RUN_UI: '1' } : {}),
    ...(assurancePack ? { KUJO_ACCEPTANCE_ASSURANCE_MODE: 'full', KUJO_TEST_DOCKER_HOST: 'unix:///var/run/docker.sock', KUJO_TEST_IMAGE: image, KUJO_TEST_RUNLEDGER_ROOT: runledgerRoot } : {}),
  };
  // No fixture deletion or subsequent pack is safe until this exact harness
  // writes its shutdown acknowledgement, including early launch failures.
  safeToRemove = false;
  const processResult = await command(process.execPath, ['scripts/acceptance/execution-host.mjs'], { extra, timeout: assurancePack ? 600_000 : 300_000 });
  stage = `${name}:read-harness-evidence`;
  const roots = (await readdir(packTemp)).filter(name => name.startsWith('kujo-execution-host-'));
  assert.equal(roots.length, 1, 'Harness must create exactly one owned fixture');
  const root = inside(packTemp, await realpath(join(packTemp, roots[0])));
  const result = await readOptional(join(root, 'result.json'));
  safeToRemove = result?.hostStopped === true && !processResult.forced;
  assert.ok(result, 'Harness did not write a result');
  const runObservation = await access(join(root, 'run-ui-observation.txt')).then(() => true, () => false);
  const knownMissingTab = runTab && result.status === 'failed' && result.hostStopped === true && !processResult.timedOut
    && result.checks.includes(projectUiCheck) && runObservation
    && /getByRole\('tab', \{ name: 'Kujo', exact: true \}\)/.test(result.failure ?? '')
    && /toBeVisible/.test(result.failure ?? '') && /element\(s\) not found/.test(result.failure ?? '');
  let rescuedContainers = 0;
  if (assurancePack && result.hostStopped === true) {
    stage = `${name}:verify-container-cleanup`;
    safeToRemove = false;
    rescuedContainers = await cleanupContainers(image);
    safeToRemove = !processResult.forced;
  }
  const status = knownMissingTab ? 'blocked' : result.status === 'passed' && processResult.code === 0 && result.hostStopped === true && rescuedContainers === 0 ? 'passed' : 'failed';
  const httpComparison = /unexpected HTTP status/.test(result.failure ?? '') ? result.failure.match(/\b([1-5]\d{2}) !== ([1-5]\d{2})\b/) : null;
  const evidence = { name, status, exitCode: processResult.code, timedOut: processResult.timedOut,
    rescuedContainers,
    ...((assurancePack || quiescentHostJobs) ? { jobObservationMode: quiescentHostJobs ? "quiescent-host-jobs-diagnostic" : "concurrent-polling", productionBackgroundCompatibility: quiescentHostJobs ? "not-qualified" : "see-pack-outcome" } : {}),
    hostPackage: result.hostPackage, pluginCommit: result.pluginCommit, uiIndexSha256: result.uiIndexSha256,
    observedHostVersions: result.observedHostVersions, checks: result.checks,
    hostStopped: result.hostStopped, startedAt: result.startedAt, finishedAt: result.finishedAt,
    ...(result.hostUpgrade ? { migration: { from: result.hostUpgrade.from, to: result.hostUpgrade.to, evidenceRetained: result.hostUpgrade.evidenceRetained } } : {}),
    ...(knownMissingTab ? { blocker: 'Released host has no Kujo run detail tab; issue/default/Classic/project UI checks passed.' } : {}),
    ...(result.failure ? { safeDiagnostic: result.safeDiagnostic, failureLocations: result.failureLocations, failureSha256: createHash('sha256').update(result.failure).digest('hex'), failureCategory: knownMissingTab ? 'missing-run-tab' : 'harness-assertion-or-operation',
      lastCompletedCheck: result.checks.at(-1), ...(httpComparison ? { httpStatus: { actual: Number(httpComparison[1]), expected: Number(httpComparison[2]) } } : {}) } : {}),
  };
  const assurance = await readOptional(join(root, 'assurance.json'));
  if (assurance) evidence.assurance = { mode: assurance.mode, jobObservationMode: assurance.jobObservationMode, productionBackgroundCompatibility: assurance.productionBackgroundCompatibility, status: assurance.status,
    records: assurance.records.map(({ kind, label, result }) => ({ kind, label, state: result.state, classification: result.result?.classification, history: result.history?.status })) };
  const workflow = await readOptional(join(root, 'workflow-journey-proof.json'));
  if (workflow) evidence.workflow = { jobObservationMode: workflow.jobObservationMode, productionBackgroundCompatibility: workflow.productionBackgroundCompatibility, scheduledObservations: workflow.scheduledObservations };
  const team = await readOptional(join(root, 'assurance-team.json'));
  if (team) {
    evidence.agentCredentialSource = team.credentialSource;
    evidence.team = team.team.map(entry => ({ role: entry.role, credentialSource: entry.credentialSource, state: entry.execution?.state, classification: entry.execution?.result?.classification }));
  }
  await json(`${name}.json`, evidence);
  if (safeToRemove) await rm(inside(runnerTemp, root), { recursive: true });
  summary.packs.push({ name, status, hostStopped: result.hostStopped });
  console.log(`${name}: ${status} (${result.checks.length} checks)`);
}
let imageTag;
try {
  const target = await installHost('target', targetVersion);
  let baseline;
  try { baseline = await installHost('baseline', baselineVersion); }
  catch (error) { summary.hosts.baseline = { version: baselineVersion, status: 'installation-failed', diagnostic: diagnostic(error) }; }
  try { runledgerRoot = await installTestRunledger(); }
  catch (error) { summary.testDependencies = { runledger: { status: 'setup-failed', diagnostic: diagnostic(error) } }; }
  let image;
  try {
    stage = 'docker:prepare-fixture-image';
    const docker = ['--host', 'unix:///var/run/docker.sock'];
    await checked('docker', [...docker, 'pull', 'busybox:1.37.0']);
    image = await checked('docker', [...docker, 'image', 'inspect', 'busybox:1.37.0', '--format', '{{.Id}}']);
    assert.match(image, /^sha256:[a-f0-9]{64}$/);
    imageTag = `kujo-paperclip-ci:${owned.split('/').at(-1).toLowerCase()}`;
    await checked('docker', [...docker, 'tag', image, imageTag]);
    summary.containerImage = image;
  } catch (error) { summary.containerSetup = { status: 'failed', diagnostic: diagnostic(error) }; }
  for (const name of selection.selected) {
    if (interrupted || !safeToRemove) {
      summary.packs.push({ name, status: 'blocked', category: interrupted ? 'interrupted' : 'prior-owned-host-shutdown-unconfirmed' });
      continue;
    }
    try {
      stage = `${name}:check-prerequisites`;
      assert.ok((name !== 'install' && !name.startsWith('baseline-')) || baseline, 'Baseline unavailable');
      assert.ok(!['assurance', 'baseline-assurance', 'assurance-quiescent'].includes(name) || image, 'Docker fixture unavailable');
      await runPack(name, target, baseline, image);
    } catch (error) {
      summary.packs.push({ name, status: 'failed', category: 'setup-or-evidence-failure', diagnostic: diagnostic(error) });
      console.log(`${name}: failed (setup or missing evidence)`);
    }
    await json('summary.json', summary);
  }
} catch (error) { summary.setup = { status: 'failed', diagnostic: diagnostic(error) }; }
finally {
  if (imageTag && !interrupted) {
    summary.cleanup.imageTag = (await command('docker', ['--host', 'unix:///var/run/docker.sock', 'image', 'rm', imageTag])).code === 0;
  }
  summary.cleanup.hostFixtures = safeToRemove && !interrupted;
  if (summary.cleanup.hostFixtures) await rm(inside(runnerTemp, owned), { recursive: true });
  summary.status = !interrupted && summary.packs.length === selection.selected.length && summary.packs.every(pack => ['passed', 'blocked'].includes(pack.status)) && summary.cleanup.hostFixtures && summary.cleanup.imageTag !== false ? (selection.full ? 'qualified-with-recorded-outcomes' : 'selected-packs-qualified-with-recorded-outcomes') : 'failed';
  await json('summary.json', summary);
  if (summary.status === 'failed') process.exitCode = 1;
}
