import { createHash } from "node:crypto";

const states = new Set(["active", "paused", "disabled", "pending", "queued", "running", "succeeded", "failed", "cancelled"]);
const triggers = new Set(["manual", "schedule", "retry"]);
function errorClass(value) {
  if (typeof value !== "string" || !value) return "none";
  if (/Queued fixture could not verify|Some queued workflow operations|Some assurance jobs/.test(value)) return "queue-reconciliation";
  if (/timeout|timed out/i.test(value)) return "timeout";
  if (/company.*scope|scope.*company|company.*required/i.test(value)) return "company-scope";
  if (/permission|unauthorized|forbidden|capability/i.test(value)) return "permission";
  if (/not running|unavailable|not accepting/i.test(value)) return "worker-unavailable";
  if (/sql|database|connection/i.test(value)) return "database";
  return "other";
}

/** Public board diagnostics only; never return raw errors, IDs or payloads. */
export async function readJobDiagnostics(call, job, triggerResult) {
  const result = { triggerReturnedRun: typeof triggerResult?.runId === "string" && typeof triggerResult?.jobId === "string" };
  if (!job?.id) return { ...result, jobDiagnosticStatus: "job-missing" };
  try {
    const jobs = (await call("/plugins/kujolang.paperclip/jobs")).data;
    const current = jobs.find(candidate => candidate.id === job.id);
    const runs = (await call(`/plugins/kujolang.paperclip/jobs/${job.id}/runs?limit=5`)).data;
    if (!Array.isArray(runs)) return { ...result, jobDiagnosticStatus: "unexpected-response" };
    const latest = runs[0];
    return { ...result, jobDiagnosticStatus: "observed", jobStatus: states.has(current?.status) ? current.status : "unknown",
      jobRunCount: runs.length, jobRunStatus: states.has(latest?.status) ? latest.status : "none",
      jobTrigger: triggers.has(latest?.trigger) ? latest.trigger : "unknown",
      jobDurationMs: Number.isSafeInteger(latest?.durationMs) ? latest.durationMs : null,
      jobErrorClass: errorClass(latest?.error),
      jobErrorSha256: typeof latest?.error === "string" ? createHash("sha256").update(latest.error).digest("hex") : null };
  } catch (error) {
    return { ...result, jobDiagnosticStatus: "unavailable", jobErrorClass: errorClass(String(error?.message)) };
  }
}
