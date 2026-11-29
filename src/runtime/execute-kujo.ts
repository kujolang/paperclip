import { spawn } from "node:child_process";
import { realpath, stat } from "node:fs/promises";
import { isAbsolute, win32 } from "node:path";
import { KujoPluginError } from "./errors.js";
import type { ExecuteKujoInput, ExecuteKujoResult } from "./types.js";

const activeTerminators = new Set<() => Promise<void>>();

export async function terminateActiveKujoProcesses(): Promise<void> {
  await Promise.allSettled([...activeTerminators].map((terminate) => terminate()));
}

export function safeChildEnv(extra: Record<string, string> = {}): NodeJS.ProcessEnv {
  const allowed = ["PATH", "NODE_PATH", "LANG", "LC_ALL", "TMPDIR", "TEMP", "SYSTEMROOT", "WINDIR"];
  const env: NodeJS.ProcessEnv = {};
  for (const key of allowed) {
    const value = process.env[key];
    if (value !== undefined) env[key] = value;
  }
  const nullDevice = process.platform === "win32" ? "NUL" : "/dev/null";
  return {
    ...env,
    ...extra,
    GIT_CONFIG_NOSYSTEM: "1",
    GIT_CONFIG_GLOBAL: nullDevice,
    GIT_TERMINAL_PROMPT: "0",
    GIT_OPTIONAL_LOCKS: "0",
    GIT_EXTERNAL_DIFF: "",
    GIT_CONFIG_COUNT: "3",
    GIT_CONFIG_KEY_0: "core.fsmonitor",
    GIT_CONFIG_VALUE_0: "false",
    GIT_CONFIG_KEY_1: "core.hooksPath",
    GIT_CONFIG_VALUE_1: nullDevice,
    GIT_CONFIG_KEY_2: "diff.external",
    GIT_CONFIG_VALUE_2: "",
  };
}

export function windowsTaskkillPath(environment: NodeJS.ProcessEnv): string | null {
  const systemRoot = environment.SystemRoot || environment.WINDIR;
  if (!systemRoot || !/^[A-Za-z]:[\\/]/.test(systemRoot)) return null;
  return win32.join(systemRoot, "System32", "taskkill.exe");
}

async function assertDirectory(cwd: string): Promise<string> {
  if (!cwd || !isAbsolute(cwd)) {
    throw new KujoPluginError("KUJO_WORKSPACE_NOT_FOUND", "Workspace path must be absolute", { cwd });
  }
  const resolved = await realpath(cwd).catch(() => null);
  if (!resolved || !(await stat(resolved)).isDirectory()) {
    throw new KujoPluginError("KUJO_WORKSPACE_NOT_FOUND", "Workspace directory does not exist", { cwd });
  }
  return resolved;
}

export async function executeKujo(input: ExecuteKujoInput): Promise<ExecuteKujoResult> {
  const cwd = await assertDirectory(input.cwd);
  if (input.signal?.aborted) throw new KujoPluginError("KUJO_EXEC_CANCELLED", "Kujo execution was cancelled before process start");
  const start = performance.now();

  return await new Promise<ExecuteKujoResult>((resolve, reject) => {
    const child = spawn(input.executable, input.args, {
      cwd,
      env: safeChildEnv(input.env),
      shell: false,
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true,
      detached: process.platform !== "win32",
    });

    const stdout: Buffer[] = [];
    const stderr: Buffer[] = [];
    let stdoutBytes = 0;
    let stderrBytes = 0;
    let timedOut = false;
    let outputExceeded = false;
    let cancelled = false;
    let killTimer: NodeJS.Timeout | undefined;
    let treeTermination: Promise<void> | undefined;

    const signalTree = (signal: NodeJS.Signals) => {
      if (process.platform !== "win32" && child.pid) {
        try {
          process.kill(-child.pid, signal);
          return;
        } catch { /* Fall back to the direct child below. */ }
      }
      child.kill(signal);
    };

    const forceWindowsTree = (): Promise<void> => new Promise((done) => {
      let finished = false;
      const finish = (killChild = false) => {
        if (finished) return;
        finished = true;
        if (killChild && child.exitCode === null && child.signalCode === null) child.kill("SIGKILL");
        child.stdout.destroy();
        child.stderr.destroy();
        done();
      };
      if (!child.pid) return finish();
      const taskkill = windowsTaskkillPath(process.env);
      if (!taskkill) return finish(true);
      const killer = spawn(taskkill, ["/pid", String(child.pid), "/t", "/f"], {
        env: safeChildEnv(),
        shell: false,
        stdio: "ignore",
        windowsHide: true,
        signal: AbortSignal.timeout(2_000),
      });
      killer.once("error", () => finish(true));
      killer.once("close", (code) => finish(code !== 0));
    });

    const terminate = () => {
      if (process.platform === "win32") {
        treeTermination ??= forceWindowsTree();
      } else {
        signalTree("SIGTERM");
        treeTermination ??= new Promise<void>((done) => {
          killTimer = setTimeout(() => {
            signalTree("SIGKILL");
            child.stdout.destroy();
            child.stderr.destroy();
            done();
          }, 1_000);
          killTimer.unref();
        });
      }
    };

    const terminateAndWait = async () => {
      cancelled = true;
      terminate();
      await treeTermination;
    };
    activeTerminators.add(terminateAndWait);
    input.signal?.addEventListener("abort", terminateAndWait, { once: true });
    if (input.signal?.aborted) void terminateAndWait();

    const cleanup = () => {
      activeTerminators.delete(terminateAndWait);
      input.signal?.removeEventListener("abort", terminateAndWait);
    };

    const append = (chunks: Buffer[], length: number, chunk: Buffer, limit: number): number => {
      const accepted = Math.min(chunk.byteLength, Math.max(0, limit - length));
      if (accepted < chunk.byteLength && !outputExceeded) {
        outputExceeded = true;
        terminate();
      }
      if (accepted > 0) chunks.push(chunk.subarray(0, accepted));
      return length + accepted;
    };

    child.stdout.on("data", (chunk: Buffer) => {
      stdoutBytes = append(stdout, stdoutBytes, chunk, input.maxStdoutBytes);
    });
    child.stderr.on("data", (chunk: Buffer) => {
      stderrBytes = append(stderr, stderrBytes, chunk, input.maxStderrBytes);
    });

    const timer = setTimeout(() => {
      timedOut = true;
      terminate();
    }, input.timeoutMs);
    timer.unref();

    child.once("error", (error) => {
      clearTimeout(timer);
      if (killTimer && !treeTermination) clearTimeout(killTimer);
      cleanup();
      reject(new KujoPluginError("KUJO_RUNTIME_EXEC_FAILED", error.message, { executable: input.executable }));
    });

    if (process.platform !== "win32") {
      child.once("exit", () => {
        if (!treeTermination) signalTree("SIGKILL");
      });
    }

    child.once("close", async (code) => {
      clearTimeout(timer);
      await treeTermination;
      cleanup();
      const details = {
        executable: input.executable,
        exitCode: code ?? -1,
        stdout: Buffer.concat(stdout, stdoutBytes).toString("utf8"),
        stderr: Buffer.concat(stderr, stderrBytes).toString("utf8"),
        durationMs: Math.round(performance.now() - start),
        timedOut,
      };
      if (cancelled && !timedOut && !outputExceeded) {
        reject(new KujoPluginError("KUJO_EXEC_CANCELLED", "Kujo execution was cancelled", details));
      } else if (outputExceeded) {
        reject(new KujoPluginError("KUJO_OUTPUT_LIMIT", "Kujo output exceeded the configured byte limit", details));
      } else if (timedOut) {
        reject(new KujoPluginError("KUJO_EXEC_TIMEOUT", `Kujo exceeded ${input.timeoutMs} ms`, details));
      } else {
        resolve({ ...details, runtimeVersion: "unknown" });
      }
    });
  });
}

export async function executeVersion(executable: string, cwd: string, timeoutMs = 5_000): Promise<string> {
  const result = await executeKujo({
    executable,
    cwd,
    args: ["--version"],
    timeoutMs,
    maxStdoutBytes: 16_384,
    maxStderrBytes: 16_384,
  });
  if (result.exitCode !== 0) {
    throw new KujoPluginError("KUJO_RUNTIME_EXEC_FAILED", "Kujo --version failed", result);
  }
  const match = `${result.stdout}\n${result.stderr}`.match(/^kujo\s+v?(\d+\.\d+\.\d+)(?:\s|$)/im);
  if (!match?.[1]) {
    throw new KujoPluginError("KUJO_RUNTIME_INCOMPATIBLE", "Unable to parse Kujo runtime version");
  }
  return match[1];
}
