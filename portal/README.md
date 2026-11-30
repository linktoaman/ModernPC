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
  npm test
  npm audit --registry="$APPROVED_NPM_REGISTRY" --audit-level=high
)
```

The explicit audit must complete successfully against the approved service and
report no high or critical findings. High or critical findings block handoff.
An outage, timeout, missing result, or incomplete audit is **blocked**, not
clean; rerun when the approved service is available. Install success does not
count as an audit pass.

Set the validation harness's ESLint and Jest `root` values to `portal`, so
dependency setup and both tools run from the directory with their configuration
and lockfile. The default `frontend` root does not exist in this repository.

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

## AC-004 browser smoke

Run this on the approved loopback host against the same `dist/` used for the
HTTP checks. Use a clean browser profile with extensions, autofill, and sync
disabled. Confirm the synthetic test data classification under `ARC-OQ-005`
before use. Do not use employee data or copy anything from the scan fixtures.

1. Before loading `/#feedback`, open DevTools Network, select **All**, enable
   **Preserve log** and disable cache. Load the page. Inspect each request's
   method, full URL (including query), destination, headers, and payload/body.
   Expect only loopback GETs for the document and its known static resources,
   with no request bodies, external assets, or fixture loads. Note the baseline
   in the browser's Storage/Application panel for this origin.
2. Submit with both fields empty, then with spaces only in both fields.
   Expect both field errors, focus on Name, and no preview. Correct only Name
   and submit again: expect only the Feedback error and focus on Feedback.
3. Use two distinct temporary markers, one per field: for example, a synthetic
   `QA-NAME-` token in Name and a different `QA-FEEDBACK-` token in Feedback.
   Append a distinct random suffix to each for this run. Include the benign
   literal text `<em>QA note</em>` alongside the Feedback marker. Submit and
   verify the success announcement and the exact submitted text in the preview;
   inspect the preview DOM to confirm that the text did not create an `em`
   element. Clear a field, verify the snapshot stays unchanged while editing,
   then submit and verify the failed submission leaves it unchanged. Restore
   valid values in both fields using a fresh pair of distinct synthetic
   markers. Submit again and verify the success announcement and preview now
   reflect the new values.
4. Check the Network log after typing, each submit, and reload. Expect no new
   requests from edits or submissions, including no navigation, fetch, beacon,
   or WebSocket activity. Confirm none of the four markers or their encoded
   forms appear in any request URL, header or body, or in the browser address
   bar (including query and fragment). Check that no marker appears in console
   output.
5. Compare Storage/Application with the baseline. Check cookies, local and
   session storage, IndexedDB, and Cache Storage: expect no new app data and
   no marker in any key or value. Confirm no portal service worker is
   registered. Reload while both form values and the preview are present;
   expect both inputs blank, errors and confirmation cleared, and the default
   “Not submitted” / “No feedback yet” preview. Recheck requests, the URL, and
   storage after reload.

## AC-004 build isolation and evidence

1. Review the Vite config and build inputs: start with `portal/index.html`,
   follow `src/main.jsx` and the static and dynamic imports, and check CSS URLs,
   public asset settings, build plugins and copy steps. Verify no path reaches
   FEAT-002 inputs, and confirm `publicDir` is disabled. Cross-check the
   FEAT-002 isolated input inventory when available; do not import, open in
   the browser, or execute any fixture.
2. Inspect the actual `portal/dist/` file inventory and references in emitted
   HTML, CSS, and scripts. Check for unexpected files, symlinks, fixture paths
   or content, and fixture references. Check for external `.map` files and
   inline `sourceMappingURL` directives. If present, inspect `sources`,
   `sourceRoot`, and `sourcesContent` in the maps for fixture paths or content.
3. Compare browser loads against the output inventory. With FEAT-002's
   inventory, use a non-rendering HTTP client to GET representative exact
   fixture URLs on the loopback host. Verify `404` and a generic not-found
   response (no fixture content, listing, or entry-page fallback). Inspect
   responses transiently; never open them in the browser, execute them, or
   retain them. If the inventory is unavailable, mark this check pending and
   rerun it with FEAT-002 before signing off. Stop the host after the checks.
4. In the approved restricted QA store, record the revision, tools, and
   pass/fail/blocked results for the automated cases, browser checks, build
   inspection, and fixture URL checks. Record observations such as “no submit
   requests” and “all markers absent,” never the markers or submitted values.
   Do not save HARs, screenshots, console/storage dumps, or bodies containing
   form values, and do not attach browser evidence to scanner reports.

## Handoff checklist

All checks are required; missing or failed required checks block handoff.

- [ ] Confirm the `ARC-OQ-002` toolchain and host invocation and the `ARC-OQ-005`
  layout and classification. Record the revision, lockfile, and tool versions.
- [ ] Complete local `npm ci`, build, lint, and the explicit high/critical
  dependency audit against the approved registry and advisory service.
- [ ] Pass the FEAT-001 automated tests and complete the AC-004 browser smoke
  on the approved loopback build.
- [ ] Pass the static HTTP and AC-004 build isolation checks with FEAT-002's
  input inventory, and record both results without retaining form values.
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
