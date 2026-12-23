import assert from "node:assert/strict";

export const HOST_PACKS = Object.freeze(["job-scope", "baseline-job-scope", "admission", "baseline-admission", "baseline-workflows", "baseline-assurance", "core", "broad", "knowledge", "accountability", "events", "connections", "install", "ui", "run-tab", "assurance", "assurance-quiescent", "workflows-quiescent"]);
export function selectHostPacks(raw = "") {
  assert.equal(typeof raw, "string");
  const selected = raw.trim() === "" ? [...HOST_PACKS] : raw.split(",").map(value => value.trim());
  assert.ok(selected.length <= HOST_PACKS.length && selected.every(name => HOST_PACKS.includes(name)), "KUJO_HOST_PACKS must contain only supported pack names");
  assert.equal(new Set(selected).size, selected.length, "KUJO_HOST_PACKS cannot contain duplicates");
  return { selected, full: selected.length === HOST_PACKS.length };
}
