# QA Feedback Portal: Local Acceptance and Handoff

**Draft — not approved for acceptance.** `ARC-OQ-002` is open. Before locking
the toolchain or using this runbook for acceptance, the Engineering Lead must
confirm supported Node.js, npm, React, Vite, and Semgrep versions, the npm
registry and advisory service, and the static host and browser tooling. Record
the approved values and commands here after that decision. Ownership, document
version, dates, and approvals remain for `ARC-OQ-003` document review. Before
handoff, the Engineering Lead and Security Reviewer must confirm the `portal/`
and `qa/` separation and classification under `ARC-OQ-005`.

## Locked install, build, and local audit

Run from the repository root on the QA workstation. Set `APPROVED_NPM_REGISTRY`
to the approved URL and confirm that npm will query the approved advisory service
for that configuration. Check that the committed `portal/package-lock.json`
matches `portal/package.json` and resolves packages through approved sources.
Stop on any failure or if the portal lockfile or approved configuration is
missing. Do not substitute the repository-root lockfile or generate a new one
for acceptance.

```sh
(
  set -eu
  cd portal
  : "${APPROVED_NPM_REGISTRY:?Set the registry confirmed under ARC-OQ-002}"
  npm ci --registry="$APPROVED_NPM_REGISTRY" --no-audit
  npm run build
  npm run lint
  npm audit --registry="$APPROVED_NPM_REGISTRY" --audit-level=high
)
```

The explicit audit must complete successfully against the approved service and
report no high or critical findings. High or critical findings block handoff.
An outage, timeout, missing result, or incomplete audit is **blocked**, not
clean; rerun when the approved service is available. Install success does not
count as an audit pass.

The validation harness must use `portal` as the ESLint and Jest working
directory. Both tools are configured in `portal/`; there is no `frontend/`
application directory in this repository.

## Static host and HTTP smoke

**Acceptance host: blocked pending `ARC-OQ-002`.** No approved invocation is
recorded. After the Engineering Lead records the decision, update this table
with the actual values before QA runs the acceptance checks.

| Required handoff detail | Recorded value |
| --- | --- |
| Engineering Lead decision record | `ARC-OQ-002` is open |
| Approved host and version | Pending |
| Working directory and exact start command, including flags | Pending |
| Loopback bind address, port, and browser URL | Pending |
| Required configuration and its location (or explicit confirmation that none is needed) | Pending |

If any value is missing, stop: do not substitute Vite dev mode or the
developer preview for the approved acceptance host.

The approved invocation must bind only to loopback on the QA workstation and
use exactly `portal/dist/` as its document root. It must serve the built entry
at `/` and emitted assets at their real paths, with no directory indexes,
aliases or symlinks exposing files outside the root, or fallback to the entry
page for unmapped URLs. It must not expose the source tree, `qa/`, or a feedback
endpoint.

After building the portal and starting the approved host from the recorded
working directory, inspect its listening socket to confirm it is
bound only to loopback, not to a wildcard or workstation network address. Use
the approved loopback URL to check the following over HTTP (for example, with
`curl -i`), then stop the host when browser smoke is complete:

| GET request | Required result |
| --- | --- |
| `/` | `200` and the built entry page |
| Emitted asset URLs referenced by the built page | `200` and the expected assets, not HTML fallback |
| `/not-a-portal-route` and an absent asset URL | `404` |
| An emitted asset directory with no index, such as `/assets/` | `404`, no directory listing |
| `/src/main.jsx`, `/package.json`, and a known `qa/` fixture URL | `404`, no source, metadata, or fixture content |

## Handoff checklist

All checks are required; missing or failed required checks block handoff.

- [ ] Confirm the `ARC-OQ-002` toolchain and host invocation and the `ARC-OQ-005`
  layout and classification. Record the revision, lockfile, and tool versions.
- [ ] Complete local `npm ci`, build, lint, and the explicit high/critical
  dependency audit against the approved registry and advisory service.
- [ ] Pass FEAT-001 automated tests for required fields, successful confirmation
  and preview, and literal rendering of markup-like text. On the loopback build,
  smoke-test those behaviors in the approved browser; confirm reload clears the
  form and preview, form values are neither transmitted nor persisted, and no
  off-host requests occur.
- [ ] Verify FEAT-001 isolation: pass the static HTTP checks, inspect the built
  output for fixture exclusion, and confirm the portal does not import, execute,
  or link to the scan-only fixtures.
- [ ] Pass FEAT-002 checker tests and obtain a current gate **pass**: scan the
  isolated fixtures with the current approved local Semgrep ruleset and telemetry
  disabled. Require a qualifying match at the manifest location with an accepted
  rule ID for each of the three expected categories. Incomplete scans or unrelated
  matches do not pass.
- [ ] Record the FEAT-002 historical comparison separately using the original
  output and recorded configuration. Mark categories without evidence of
  equivalent historical coverage as **not comparable**; never infer a baseline
  or use historical results in place of the current gate.
- [ ] Keep raw scan output, historical configuration, and other confidential
  evidence in the restricted QA store outside the repository. Confirm store
  controls under `ARC-OQ-004` before retaining evidence. Do not log form values
  or include real credentials.

## Rollback

Rebuild a previously accepted revision with that revision's committed portal
lockfile and use its matching fixture manifest. Record the rebuilt revision and
current ruleset, then rerun the current gate and applicable local handoff checks
before claiming acceptance. Use a historical ruleset only for comparison. There
is no feedback data to migrate or restore.
