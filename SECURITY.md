# Security

## Reporting a vulnerability

Report it privately through GitHub: open the repository's **Security** tab
and choose **Report a vulnerability**. Please don't open a public issue.

Include what you found, the version or commit, and the steps to reproduce
it. You'll get a reply within three business days saying whether we can
reproduce it and what happens next. When a fix ships, the advisory credits
you unless you'd rather it didn't.

## Supported versions

Belltower hasn't had a release yet. Fixes go to the `main` branch. Once
releases start, the latest minor release gets security fixes.

## What's in scope

The code in this repository: the core, the adapters, the CLI, the status
page builder and the examples. A vulnerability in a dependency belongs to
that project, but tell us if Belltower uses it in a way that exposes
deployments, so we can upgrade or work around it.

Each deployment's own configuration, secrets and cloud account are outside
this repository and are the deployer's to secure.

## How dependencies are kept patched

- Dependabot opens a pull request as soon as an advisory affects a
  dependency, and grouped updates for npm packages and GitHub Actions every
  Monday. CI runs the typecheck and tests on each one.
- The Security workflow runs `pnpm audit` and Semgrep on every push, every
  pull request and every Monday. It fails on a high or critical advisory in
  a runtime dependency, or a critical advisory in any dependency.
- A fix for a transitive dependency goes in `overrides` in
  `pnpm-workspace.yaml`, with the advisory and the package it comes in
  through. An advisory that can't reach a deployment goes in
  `auditConfig.ignoreGhsas` there, with the reason.
- Only the packages listed in `allowBuilds` in `pnpm-workspace.yaml` can run
  install scripts.
- GitHub Actions are pinned to commit SHAs.
- Secret scanning and push protection are on for the repository.

High and critical advisories that affect a deployment are fixed within
seven days of disclosure, and others in the next routine update.
