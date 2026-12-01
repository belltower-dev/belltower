# Decisions

Decisions about Belltower's scope and how work on it is done, with the
reason for each. The design itself lives in [spec.md](spec.md); this file
records why a line was drawn where it is. Add new decisions at the end,
dated.

## 2026-11-19: Scope is split into "Out of scope" and "Not yet"

The spec's old "What it won't do" list mixed three kinds of item: things
that are a different product, things that runtimes make hard, and things
that were only waiting their turn. It is now two sections in
[spec.md](spec.md).

**Out of scope**, because each would break one of the goals in
[direction.md](direction.md):

- Logs, traces, metrics, error tracking and session replay. They need
  ingestion that runs all the time, and Belltower runs nothing between
  checks.
- On-call rotations, calendars and teams. Changing who is on call needs
  people to sign in, which means an app with accounts. Alerts escalate down
  one short list of contacts instead.
- A built-in AI investigator or post-mortem tool. Incidents are files an
  agent can read, so the agent a team already uses does the investigating.
  Post-mortems are Markdown in the deployment's repository.

**Not yet**, each listed in the plan's "Later" section with what it waits
on:

- Ping, TCP, UDP, DNS, SMTP, POP and IMAP checks. `fetch` can't open these
  connections and runtimes differ (Workers: TCP only; Lambda: TCP and UDP,
  no ICMP; containers: all). Each type goes behind a port and a capability,
  and `assignChecks` places it only where it can run.
- Phone call alerts, as a `call` notifier on the SMS provider.
- Status page subscriptions by email, SMS and webhook, after the feeds.
  They store other people's addresses, so they need double opt-in, an
  unsubscribe link in every message, and subscriber files that never reach
  `public/` and that `belltower move` and `belltower export` carry.

**Rule that follows:** a feature belongs under "Out of scope" only if it
breaks a stated goal. A feature that is merely hard on some runtimes goes
behind a capability.

## 2026-11-19: Unrelated changes are committed separately

The repository link change (to `github.com/belltower-dev/belltower`) and
the brand assets in `docs/brand/` were committed as two commits, since
they are unrelated. This follows "commit each finished piece" in
[AGENTS.md](../AGENTS.md).

## 2026-11-19: No co-author or tool attribution in commits

[AGENTS.md](../AGENTS.md) says commits carry no co-author or tool
attribution lines, and the owner confirmed it for this session. That rule
wins over any default a tool suggests.

## 2026-12-01: Finished work also goes to a local `uat` branch

AGENTS.md says to work on `main` with no branches. The owner asked for
finished work to be placed on a local `uat` branch as well. Work is still
committed on `main`, and `uat` is moved to match it. Neither branch is
pushed unless the owner asks.

## Recommended, not yet decided

- **What to build while the AWS deploy waits:** CI that runs the core
  tests and typecheck, plus axe-core on the built status page. It blocks
  the release (WCAG 2.1 AA is a release requirement) and needs no cloud
  account. See [what-remains.md](what-remains.md).
