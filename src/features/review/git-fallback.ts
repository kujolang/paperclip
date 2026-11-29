import { execFile } from "node:child_process";
import { constants } from "node:fs";
import { lstat, open } from "node:fs/promises";
import { isAbsolute, relative, resolve, sep } from "node:path";
import { promisify } from "node:util";
import { KujoPluginError } from "../../runtime/errors.js";
import { safeChildEnv } from "../../runtime/execute-kujo.js";

const execFileAsync = promisify(execFile);

const MAX_UNTRACKED_FILE_BYTES = 25_000_000;
const MAX_UNTRACKED_TOTAL_BYTES = 100_000_000;

type FileChange = { path: string; status: string; additions: number; deletions: number; binary: boolean };

function category(path: string): string | undefined {
  const lower = path.toLowerCase();
  if (/(^|\/)(package\.json|cargo\.toml|pyproject\.toml|go\.mod)$/.test(lower)) return "dependency_manifests";
  if (/(^|\/)(package-lock\.json|pnpm-lock\.yaml|yarn\.lock|cargo\.lock|go\.sum)$/.test(lower)) return "lockfiles";
  if (/(^|\/)(dist|build|generated)(\/|$)/.test(lower)) return "generated";
  if (/(^|\/)\.github\/workflows\//.test(lower)) return "ci";
  return undefined;
}

async function git(cwd: string, args: string[]): Promise<string> {
  const { stdout } = await execFileAsync("git", ["-C", cwd, ...args], {
    encoding: "utf8",
    env: safeChildEnv(),
    maxBuffer: 20_000_000,
    timeout: 10_000,
    windowsHide: true,
  });
  return stdout;
}

async function untrackedLineCount(cwd: string, path: string, budget: { remaining: number }): Promise<number> {
  const filename = resolve(cwd, path);
  const nested = relative(cwd, filename);
  if (!nested || nested === ".." || nested.startsWith(`..${sep}`) || isAbsolute(nested)) return 0;

  const expected = await lstat(filename).catch(() => null);
  if (!expected?.isFile() || expected.nlink !== 1 || expected.size > MAX_UNTRACKED_FILE_BYTES) return 0;
  if (expected.size > budget.remaining) {
    throw new KujoPluginError("KUJO_OUTPUT_LIMIT", "Git fallback untracked files exceed the line-count budget");
  }
  budget.remaining -= expected.size;

  try {
    const file = await open(filename, constants.O_RDONLY | (constants.O_NONBLOCK || 0) | (constants.O_NOFOLLOW || 0));
    try {
      const actual = await file.stat();
      if (!actual.isFile() || actual.nlink !== 1 || actual.size !== expected.size
        || actual.dev !== expected.dev || actual.ino !== expected.ino) return 0;
      const chunk = Buffer.alloc(Math.min(64 * 1024, expected.size + 1));
      let position = 0;
      let lines = 0;
      while (position <= expected.size) {
        const { bytesRead } = await file.read(chunk, 0, Math.min(chunk.length, expected.size + 1 - position), position);
        if (!bytesRead) return lines;
        position += bytesRead;
        for (let offset = 0; offset < bytesRead; offset++) {
          if (chunk[offset] === 10) lines++;
        }
      }
      return 0;
    } finally { await file.close(); }
  } catch {
    // A disappeared or unreadable file remains an addition with unknown churn.
    return 0;
  }
}

export async function analyzeWithGit(input: {
  cwd: string;
  mode?: "working_tree" | "range";
  base: string;
  head?: string;
}) {
  const spec = input.mode === "range" && input.head ? `${input.base}..${input.head}` : input.base;
  const [numstat, statuses, untracked] = await Promise.all([
    git(input.cwd, ["diff", "--numstat", "--no-ext-diff", "--no-textconv", "--no-renames", "-z", spec, "--"]),
    git(input.cwd, ["diff", "--name-status", "--no-ext-diff", "--no-textconv", "--no-renames", "-z", spec, "--"]),
    input.mode === "range" ? Promise.resolve("") : git(input.cwd, ["ls-files", "--others", "--exclude-standard", "-z"]),
  ]);
  const statusParts = statuses.split("\0").filter(Boolean);
  const statusByPath = new Map<string, string>();
  for (let index = 0; index + 1 < statusParts.length; index += 2) statusByPath.set(statusParts[index + 1]!, statusParts[index]!);

  const files: FileChange[] = [];
  for (const entry of numstat.split("\0").filter(Boolean)) {
    const [added = "0", deleted = "0", path = ""] = entry.split("\t");
    if (!path) continue;
    files.push({
      path,
      status: statusByPath.get(path) ?? "M",
      additions: added === "-" ? 0 : Number.parseInt(added, 10) || 0,
      deletions: deleted === "-" ? 0 : Number.parseInt(deleted, 10) || 0,
      binary: added === "-" || deleted === "-",
    });
  }
  const lineBudget = { remaining: MAX_UNTRACKED_TOTAL_BYTES };
  for (const path of untracked.split("\0").filter(Boolean)) {
    files.push({ path, status: "A", additions: await untrackedLineCount(input.cwd, path, lineBudget), deletions: 0, binary: false });
  }
  const categories: Record<string, string[]> = {};
  for (const file of files) {
    const name = category(file.path);
    if (name) (categories[name] ??= []).push(file.path);
  }
  const additions = files.reduce((total, file) => total + file.additions, 0);
  const deletions = files.reduce((total, file) => total + file.deletions, 0);
  const churn = additions + deletions;
  return {
    base: input.base,
    head: input.mode === "range" ? input.head : "working tree",
    summary: {
      files_changed: files.length,
      files_deleted: files.filter((file) => file.status === "D").length,
      lines_added: additions,
      lines_deleted: deletions,
      total_churn: churn,
      risk_level: files.length > 50 || churn > 2_000 ? "high" : files.length > 15 || churn > 500 ? "medium" : "low",
    },
    categories,
    files,
  };
}
