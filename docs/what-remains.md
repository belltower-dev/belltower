# What remains

What is left to do on Belltower as of 2026-12-01, and who it waits on.
The detailed steps and done-when checks are in [plan.md](plan.md); the
reasons behind settled choices are in [decisions.md](decisions.md).

**In short:** the code for phases 1 and 2 is mostly written, but nothing
has been deployed, so none of the plan's done-when checks are ticked.
Phases 3 and 4 have not started. The next step needs an AWS account.

## Left for the owner

These need an account, money, a judgment call, or an action only the
owner can take.

1. **Deploy `examples/aws-sam` to three AWS regions.** This is the plan's
   only "Next" item and it closes phase 1. Run `pnpm bundle` in the
   example, deploy, then check:
   - every region writes a results file every minute
   - one region failing alone raises no alert; all regions failing alerts
   - a missed heartbeat alerts, and so does a `/fail` ping
   - a P1 `rejectKeyword` check sends an SMS (needs SNS SMS set up in the
     account)
2. **Decide what to build while the deploy waits.** Recommended: CI with
   the core tests, typecheck and axe-core on the built page. See
   "Left for the agent" below.
3. **Push when ready.** Nothing from this session has been pushed. `main`
   and the local `uat` branch hold the same commits.
4. **Confirm the "Out of scope" list** in [spec.md](spec.md). It was
   written on the agent's recommendation; change it if a line is drawn in
   the wrong place.
5. **Later, before the public release:** run Belltower on a real
   deployment for a month, do the manual accessibility pass, and approve
   making the repository public.

## Left for the agent

Work that needs no cloud account, in suggested order.

1. **CI.** Add a workflow that runs `pnpm test` and `pnpm typecheck` on
   every push. The repository has no CI yet.
2. **axe-core on the status page.** Build the page for every state, in
   light and dark, at 320 pixels wide, and fail on any violation. This is
   a phase 2 step and a release requirement.
3. **Guard the core's imports.** A test or lint rule that fails if
   `packages/core` imports a Node built-in or a cloud SDK. A search on
   2026-12-01 found none, so the phase 1 check passes today; the guard
   keeps it that way.
4. **Freshness docs.** Explain how a deployment gets alerted when
   `status.json` stops updating, since the monitor can't watch itself.
5. **Secrets canary test** (direction.md #4). Fill every secret, header,
   token and address in a config with a distinct value, build the page,
   and fail if any value appears in `public/` or the built site.
6. **Phase 3:** email round trip (Inbox port, SES inbound), TLS inspector
   in the AWS and container adapters, domain checks over RDAP, SMS through
   a generic provider, repeat alerts until acknowledged by a signed link,
   and alert emails in HTML with a plain-text part.
7. **Phase 4:** the Cloudflare adapter, a container image, deploy examples
   for Cloud Run, Kubernetes and Knative, the Store contract suite in CI
   against several emulators, per-platform quick starts, `SECURITY.md`,
   `CONTRIBUTING.md`, a changelog and the Accessibility Conformance Report.

## Needs a running deployment

These phase 2 checks can only be run once something is deployed:

- a forced outage appears on the page within two minutes
- maintenance minutes stay out of downtime and alerts are held back
- the page shows the last built state with JavaScript off
- each Markdown copy says the same as its page

## Requirements not yet in the spec

From [direction.md](direction.md). Fold each into the spec and plan when
its phase comes up.

- #2 Moving between platforms: `belltower move`, `belltower export`,
  versioned file formats with JSON Schemas.
- #3 Importers from other tools' exported configs.
- #6 Webhooks that send Slack and Discord message formats.
- #7 The rest of the public status API: CORS, caching, embedding docs.
- #8 Optional metrics export.
- #9 Deploying in ten minutes.
- #10 Agent features beyond the CLI rules.
- #13 Acknowledging, escalation, quiet hours and an inbound alert API.

## Later

From the plan's "Later" list: a scripted browser check; subscriptions by
email, then SMS and webhook; a phone call notifier; ping, TCP, UDP, DNS,
SMTP, POP and IMAP check types behind capabilities.
