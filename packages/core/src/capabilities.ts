import type { Capabilities } from "./ports.ts"

/*
 * Assigns each check to the regions that can run it (docs/spec.md,
 * "Capabilities"). A check no region can run is an error at deploy, with the
 * options for fixing it, never a check that silently never runs.
 */

export type CheckType = "http" | "heartbeat" | "email" | "tls" | "domain"

export interface CheckRef {
  id: string
  type: CheckType
  /** Regions named in config; all regions when absent. */
  regions?: readonly string[]
  /** Capabilities this check needs beyond what its type needs. */
  needs?: readonly (keyof Capabilities)[]
}

export interface Region {
  name: string
  capabilities: Capabilities
}

/**
 * What a region on each adapter can do. Adapters use their own entry, and
 * the command line reads the table to check a config for a deployment on
 * another adapter. The TLS inspector arrives with certificate checks.
 */
export const ADAPTER_CAPABILITIES = {
  aws: { tlsInspector: false, inbox: false, sms: true, skipTlsVerify: true, timingBreakdown: true },
  container: { tlsInspector: false, inbox: false, sms: false, skipTlsVerify: true, timingBreakdown: true },
} as const satisfies Record<string, Capabilities>

export type AdapterName = keyof typeof ADAPTER_CAPABILITIES

export interface AssignmentError {
  check: string
  /** The check's field the error is about. */
  field: "regions" | "type" | "verifyTls"
  code: "unknown-reference" | "missing-capability"
  message: string
  fix: string
}

export type Assignment = { ok: true; byRegion: Record<string, string[]> } | { ok: false; errors: AssignmentError[] }

/** What a check needs from the region that runs it. */
function needs(check: CheckRef): (keyof Capabilities)[] {
  const out = [...(check.needs ?? [])]
  if (check.type === "tls") out.push("tlsInspector")
  if (check.type === "email") out.push("inbox")
  return out
}

const FIX: Record<keyof Capabilities, string> = {
  tlsInspector:
    "Add a region on a Node adapter (aws or container) for certificate checks, or use the Certificate Transparency fallback (docs/certificates.md).",
  inbox: "Configure an Inbox on one region, or remove the email check.",
  sms: "Configure an SMS notifier.",
  skipTlsVerify:
    "Set verifyTls to true, or add a region on a Node adapter (aws or container), which can skip certificate verification.",
  timingBreakdown: "Add a region whose adapter measures request phases, or don't require them.",
}

/**
 * Heartbeat and email checks are judged where `decide()` runs, so they go to
 * one region only: the first that can run them. Every other check runs in
 * every capable region it's assigned to.
 */
export function assignChecks(checks: readonly CheckRef[], regions: readonly Region[]): Assignment {
  const byRegion: Record<string, string[]> = Object.fromEntries(regions.map((r) => [r.name, []]))
  const errors: AssignmentError[] = []
  const known = new Set(regions.map((r) => r.name))

  for (const check of checks) {
    const unknown = (check.regions ?? []).filter((name) => !known.has(name))
    if (unknown.length) {
      errors.push({
        check: check.id,
        field: "regions",
        code: "unknown-reference",
        message: `Check "${check.id}" names regions that aren't configured: ${unknown.join(", ")}.`,
        fix: `Use one of: ${[...known].join(", ")}, or leave regions out to run in every region.`,
      })
      continue
    }
    const named = check.regions ? regions.filter((r) => check.regions?.includes(r.name)) : regions
    const need = needs(check)
    const capable = named.filter((r) => need.every((n) => r.capabilities[n]))
    if (!capable.length) {
      const missing = need.find((n) => !named.some((r) => r.capabilities[n]))
      errors.push({
        check: check.id,
        field: missing === "skipTlsVerify" ? "verifyTls" : check.regions ? "regions" : "type",
        code: "missing-capability",
        message: `Check "${check.id}" (${check.type}) can't run in any of its regions.`,
        fix: missing ? FIX[missing] : "Assign it at least one region.",
      })
      continue
    }
    const single = check.type === "heartbeat" || check.type === "email" || check.type === "tls" || check.type === "domain"
    for (const region of single ? capable.slice(0, 1) : capable) byRegion[region.name]?.push(check.id)
  }

  return errors.length ? { ok: false, errors } : { ok: true, byRegion }
}
