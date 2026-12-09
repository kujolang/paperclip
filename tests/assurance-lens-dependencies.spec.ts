import { mkdtemp, mkdir, readFile, realpath, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { packageRoot } from "../src/components/registry.js";
import { nativeAssurance } from "../src/features/assurance/native.js";

vi.mock("../src/components/registry.js", async importOriginal => {
  const actual = await importOriginal<typeof import("../src/components/registry.js")>();
  return { ...actual, packageRoot: vi.fn(actual.packageRoot) };
});
const repo = fileURLToPath(new URL("../", import.meta.url));
const roots: string[] = [];
beforeEach(() => { vi.mocked(packageRoot).mockReturnValue(repo); });
afterEach(async () => { await Promise.all(roots.splice(0).map(root => rm(root, { recursive: true, force: true }))); });

async function fixture() {
  const root = await mkdtemp(join(tmpdir(), "kujo-lens-dependencies-"));
  roots.push(root);
  const directory = join(root, "execution"), workspace = join(root, "workspace");
  await mkdir(directory); await mkdir(workspace);
  await writeFile(join(workspace, "browser.json"), JSON.stringify({ title: { contains: "Fixture" } }));
  return { root, directory, workspace, selection: { kind: "lens" as const, path: "browser.json", target: "http://127.0.0.1:3000/" },
    runtime: { executable: process.execPath, runtimeVersion: "fixture", source: "configured" as const, platform: process.platform, arch: process.arch }, dockerHost: null };
}
describe("Lens optional dependency admission", () => {
  it("prepares the actual installed versions declared by this package", async () => {
    const input = await fixture();
    const plan = await nativeAssurance(input);
    expect(plan.invocation.args).toContain("--accessibility");
    expect(await realpath(join(plan.invocation.cwd, "node_modules"))).toBe(await realpath(join(repo, "node_modules")));
    await plan.cleanup();
  });
  it.each(["playwright-core", "axe-core"])("rejects a mismatched installed %s without changing the real installation", async name => {
    const input = await fixture();
    const isolatedPackage = join(input.root, "package");
    await mkdir(isolatedPackage);
    const manifest = JSON.parse(await readFile(join(repo, "package.json"), "utf8"));
    await writeFile(join(isolatedPackage, "package.json"), JSON.stringify(manifest));
    for (const dependency of ["playwright-core", "axe-core"]) {
      const directory = join(isolatedPackage, "node_modules", dependency);
      await mkdir(directory, { recursive: true });
      await writeFile(join(directory, "package.json"), JSON.stringify({ name: dependency, version: dependency === name ? "0.0.0" : manifest.optionalDependencies[dependency] }));
    }
    vi.mocked(packageRoot).mockReturnValue(isolatedPackage);
    await expect(nativeAssurance(input)).rejects.toThrow(`Install optional ${name}@${manifest.optionalDependencies[name]} for Lens`);
  });
});
