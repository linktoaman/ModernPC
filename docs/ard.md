# Architecture Requirements Document (ARD)

## Document Metadata

- **Product/Application:** Employee Feedback Portal — Semgrep QA Harness
- **Document ID:** ARD-EFP
- **Version:** TBD (ARC-OQ-003)
- **Status:** Draft
- **Architecture Owner:** TBD (ARC-OQ-003)
- **Contributors:** TBD (ARC-OQ-003)
- **Last Updated:** TBD (ARC-OQ-003)
- **Reference PRD:** `PRD.md`

---

## 1. Architecture Summary

Deliver two separate artifacts for QA workstations: a one-page React portal that renders submitted feedback as text and an isolated Semgrep harness that never serves or executes its scan-only fixtures. The portal has no backend, persistent data, or production environment. The harness checks the current QA ruleset against three expected findings. The original scan output and recorded configuration explain historical misses but never determine the current pass result.

## 2. Architecture Drivers

- PRD-FR-001 — Require both fields and show a plain-text confirmation and preview for a valid submission.
- PRD-FR-002 — Provide labeled, isolated static-analysis cases for a fake hardcoded secret, unsafe HTML rendering, and unsafe evaluation.
- PRD-FR-003 — Require three matching findings from the current QA ruleset and compare them separately with original scan evidence.
- PRD-NFR-001 — Exclude fixtures from the portal build and runtime; never interpret submitted text as HTML or JavaScript.
- PRD-NFR-002 — Keep submitted values in page memory only; do not transmit or persist them.
- CON-001 through CON-004 — Use React and JavaScript, run checks only on QA workstations with no CI integration, isolate fixtures from the build, and apply no additional deadline, budget, or policy constraints beyond the agreed controls.

## 3. Architecture Principles

1. Separate scan inputs from runnable code and served assets.
2. Treat a successful scanner invocation and a passing detection check as distinct outcomes.
3. Reuse established repository and platform patterns where appropriate.
4. Keep presentation, orchestration, domain, integration, and persistence concerns separated.

## 4. System Context

### 4.1 Actors

- **QA staff** — Use synthetic form values, run workstation checks, review findings, and record the acceptance outcome and historical comparison.

### 4.2 External Systems

| ID | System | Purpose | Interface | Owner |
|---|---|---|---|---|
| EXT-001 | Semgrep and current QA ruleset | Scan isolated fixtures without executing them | Local CLI, versioned rules files, JSON output | QA staff for acceptance configuration |
| EXT-002 | Restricted QA evidence store | Retain original and current evidence outside the repository | Organization-managed file or document access; details in ARC-OQ-004 | Store owner TBD (ARC-OQ-004); QA staff record evidence |
| EXT-003 | Approved npm registry and advisory service | Resolve locked packages and run the dependency audit | npm client | Registry/service owner TBD (ARC-OQ-002) |

## 5. Technology Stack

| Layer | Technology | Version/Constraint | Rationale |
|---|---|---|---|
| Frontend | React, JavaScript, Vite, npm | Committed npm lockfile; supported tool versions TBD (ARC-OQ-002) | Small static application with reproducible dependency resolution |
| Backend | None | No feedback API or server-side business logic | All form processing is browser-local |
| Data | React page state; Semgrep JSON; versioned expectation manifest | No portal datastore; evidence stays outside the repository | Separates transient input from reviewable scan results |
| Hosting | Local static serving of Vite build output | Loopback only; document root limited to the built portal | The source tree and fixture directory are not served |
| QA tooling | Semgrep CLI and a local JavaScript result checker | Record Semgrep version and use a versioned local ruleset with telemetry disabled | Enforces a repeatable workstation-only check |

## 6. Logical Architecture

### 6.1 Components

#### COMP-001 — Feedback Portal

- **Responsibility:** Validate required fields and display a confirmation and plain-text preview.
- **Inputs:** Synthetic name and feedback typed by QA.
- **Outputs:** Field-level validation or a confirmation and text preview.
- **Dependencies:** React and the Vite build toolchain; no runtime network service.
- **Repository Area:** `portal/` (proposed layout).

#### COMP-002 — Scan-Only Fixtures and Expectations

- **Responsibility:** Identify the three independent fixture cases and map each to an expected source location and accepted rule IDs.
- **Inputs:** Fabricated fixture data and QA-approved rule mappings.
- **Outputs:** Labeled static-analysis files and a versioned expectation manifest.
- **Dependencies:** Current QA ruleset for the accepted rule IDs; no portal dependencies.
- **Repository Area:** `qa/fixtures/` for source fixtures; `qa/` for the manifest (proposed layout).

#### COMP-003 — Local Scan Gate and Runbook

- **Responsibility:** Run the local scan, validate its output, determine the current outcome, and document historical comparison separately.
- **Inputs:** Fixture scope, manifest, local ruleset, scanner status and JSON, and original scan evidence.
- **Outputs:** Per-category status, overall outcome, scan metadata, and a separate historical comparison record.
- **Dependencies:** COMP-002, EXT-001, and QA access to EXT-002.
- **Repository Area:** `qa/` (proposed layout; evidence is stored outside the repository).

#### COMP-004 — Loopback Static Host

- **Responsibility:** Serve only the built portal, not the application source tree or the QA directory.
- **Inputs:** Vite build artifacts.
- **Outputs:** Portal HTML and bundled assets over loopback.
- **Dependencies:** COMP-001 build output and a local static host.
- **Repository Area:** `portal/` for build and serving configuration (proposed layout).

### 6.2 Data Flow

1. COMP-004 serves the built portal to the workstation browser. QA enters synthetic values in COMP-001. A missing field blocks submission and is identified; a valid submission updates page state and the text preview. Reload clears the submission.
2. COMP-003 invokes EXT-001 against only the source files in COMP-002, using the recorded local QA ruleset. Neither the portal nor the scanner executes any fixture.
3. COMP-003 checks scanner completion, scan scope, and the JSON findings against the manifest. QA records the current outcome and scan configuration in EXT-002.
4. QA compares the current result with the original output and recorded configuration. Categories without evidence of equivalent historical coverage are marked **not comparable**, without changing the current outcome.

## 7. Architecture Decisions

### ARD-DEC-001 — Build and Serve a Browser-Only Portal

- **Status:** Accepted
- **Related Requirements:** PRD-FR-001, PRD-NFR-001, PRD-NFR-002

**Decision**

Use React and JavaScript with Vite, npm, and a committed lockfile. For QA acceptance, serve only built output on loopback. Render both submitted values as React text and retain them only in the current page's memory.

**Rationale**

A static application meets the form requirements without a feedback service or datastore. Serving only build output makes the fixture boundary smaller and easier to verify.

**Consequences**

- QA builds before acceptance testing. Submissions cannot be recovered after reload.

**Alternatives Considered**

- Vite development mode for QA acceptance — not selected because serving build artifacts avoids granting the server access to the source tree.

### ARD-DEC-002 — Gate on the Current Local Ruleset

- **Status:** Accepted
- **Related Requirements:** PRD-FR-002, PRD-FR-003, PRD-NFR-001

**Decision**

Scan the isolated fixture directory with a versioned local copy of the current QA ruleset and telemetry disabled. Use a local command to check Semgrep JSON against a versioned manifest. Require one qualifying match per category, at its expected fixture location and with an accepted rule ID. Use original scan output and configuration only for comparison.

**Rationale**

A scanner exit status or raw finding count cannot show whether the specific expected findings were detected. Versioned inputs make results attributable to a specific run configuration.

**Consequences**

- QA must confirm the three rule mappings before acceptance and update them deliberately when the ruleset changes. A skipped fixture, scan error, invalid output, or unconfigured mapping cannot pass.

**Alternatives Considered**

- Manual JSON review — not selected as the pass gate because it is less repeatable.
- Runtime registry ruleset or dedicated fixture-only rules — not selected because acceptance must measure the current QA ruleset without resolving a new copy at run time.

### ARD-DEC-003 — Keep Evidence in the Restricted QA Store

- **Status:** Accepted
- **Related Requirements:** PRD-FR-003

**Decision**

Keep original scan evidence, new reports, and comparison records outside the repository in the access-restricted QA evidence store. Classify these records as confidential security evidence and follow the store's existing retention policy.

**Rationale**

Scan reports may contain source and configuration details that should not enter the repository or portal artifacts.

**Consequences**

- QA needs access to the store. Missing original evidence limits the historical comparison but cannot satisfy or invalidate the current detection gate by itself.

**Alternatives Considered**

- Keep new evidence in an ignored workstation folder — not selected as the system of record because the restricted store provides the agreed access and retention controls.

### ARD-DEC-004 — Require Local Quality and Dependency Gates

- **Status:** Accepted
- **Related Requirements:** PRD-FR-001, PRD-FR-003, PRD-NFR-001, PRD-NFR-002

**Decision**

Require a locked install, build, lint, automated portal and scan-gate checks, browser smoke testing, and a local dependency audit that blocks high and critical findings. Use the lockfile as the dependency inventory. Apply behavior-based gates rather than numeric coverage or latency thresholds.

**Rationale**

For a workstation-only tool, handoff depends on the form, isolation, and detector checks that QA can verify directly.

**Consequences**

- QA runs the gates locally. An independent SBOM, a latency benchmark, and a load test are not required.

**Alternatives Considered**

- Manual portal checks only or a non-blocking dependency audit — not selected because they do not enforce the agreed handoff criteria.

## 8. API and Integration Architecture

### ARD-API-001 — Static Portal Delivery

- **Type:** File (via HTTP)
- **Operation/Topic:** `GET /` and requests for emitted static assets
- **Provider:** COMP-004
- **Consumers:** QA workstation browser
- **Authentication:** No application authentication; listener restricted to loopback on the QA workstation.
- **Versioning:** Static artifacts traceable to the source revision and lockfile used to build them.

**Request/Input Contract**

Requests address built static files only. The form submits to browser state, not to an HTTP endpoint; name and feedback are never sent in requests.

**Response/Output Contract**

The host serves the built entry page and assets only. There is no feedback endpoint, directory listing of source files, or file-serving route outside the document root.

**Error Handling**

Unmapped asset and fixture paths return not found. Static reads are idempotent; no submission retries or replay protocol applies.

### ARD-API-002 — Semgrep Result and Expectation Files

- **Type:** File
- **Operation/Topic:** `Semgrep JSON + expectation manifest → acceptance report`
- **Provider:** EXT-001 for scanner output; COMP-002 for expectations; COMP-003 for the evaluated report.
- **Consumers:** COMP-003 and QA staff.
- **Authentication:** Local workstation access; evidence access is controlled by EXT-002.
- **Versioning:** Record the Semgrep version and local ruleset identifier or version; version the manifest schema and contents in the repository.

**Request/Input Contract**

Each expected category identifies a repository-relative fixture path, expected source location, and a nonempty set of accepted rule IDs. Checker inputs include the scanner completion status and JSON. Normalize reported paths relative to the scan root before comparing. Define and test supported report formats for the pinned Semgrep version.

**Response/Output Contract**

Report each category as **detected**, **missing**, or **not evaluated**, and the run as **pass**, **fail**, or **incomplete**. Record the Semgrep version, ruleset version or identifier, invocation configuration, and manifest revision. A complete run with all three qualifying matches passes. A complete run with a missing match fails; unrelated findings cannot substitute for a match.

**Error Handling**

Scanner failure, skipped expected files, invalid report data, missing configuration, or an invalid manifest produces an incomplete result that cannot pass. Do not convert a scan error into a missing finding. QA may rerun after resolving the issue; reevaluating identical artifacts produces the same outcome. Historical evidence does not enter the gate.

## 9. Data Architecture

### DATA-001 — Feedback Preview State

- **Purpose:** Show the latest accepted submission in the current page.
- **System of Record:** None; draft and submitted values exist only in browser memory.
- **Classification:** Internal QA test input (assumption); synthetic values only.
- **Retention:** Current page lifetime; a reload clears the values.
- **Key Relationships:** Name and feedback form a single submission snapshot. Neither value is included in scan evidence.

### DATA-002 — Scan Evidence and Comparison

- **Purpose:** Establish the current detection outcome and document the comparison with original evidence.
- **System of Record:** EXT-002.
- **Classification:** Confidential security evidence.
- **Retention:** Existing evidence-store retention policy.
- **Key Relationships:** Current reports reference fixture paths, rule IDs, manifest revision, and current configuration. Historical comparisons reference original output and configuration and distinguish newly detected, still undetected, and not-comparable cases.

### DATA-003 — Fixture Expectation Manifest

- **Purpose:** Define what counts as a qualifying finding for each fixture category.
- **System of Record:** Version-controlled QA files.
- **Classification:** Internal QA configuration (assumption); no real secrets or scan reports.
- **Retention:** Repository version history.
- **Key Relationships:** Each category maps to a fixture location and accepted rule IDs for the current QA ruleset.

### Data Migration

- **Required:** No.
- **Approach:** No feedback migration. Preserve the original scan output and recorded configuration as historical evidence.

## 10. Security Architecture

### ARD-SEC-001 — Isolate Fixture Sources from the Runnable Portal

- **Related Requirements:** PRD-FR-001, PRD-FR-002, PRD-NFR-001

The implementation must:

- Keep all three labeled static-analysis cases outside the portal root, import graph, copy inputs, and static document root. Use the label “Intentionally vulnerable QA test code — scan only. Do not run.”
- Use fabricated, nonfunctional data and inert, scan-only cases. Verify build and serving isolation as well as detector coverage.

The implementation must not:

- Add exploit payloads, connect a fixture to real input, execute a fixture, or expose its source through the portal host.
- Interpret name or feedback as HTML or evaluate it as JavaScript in the portal.

### ARD-SEC-002 — Keep Feedback Local and Restrict Evidence

- **Related Requirements:** PRD-FR-003, PRD-NFR-002

The implementation must:

- Keep form values in page memory only. Use a versioned local ruleset with scan telemetry disabled and retain confidential reports in the restricted evidence store.

The implementation must not:

- Put form data in requests, URLs, logs, or persistent browser storage, or include confidential evidence in the repository or built portal.

### ARD-SEC-003 — Enforce Security Handoff Checks

- **Related Requirements:** PRD-FR-003, PRD-NFR-001

The implementation must:

- Require all three expected Semgrep matches and run the dependency audit locally. Block handoff on high or critical dependency findings.

The implementation must not:

- Treat an incomplete scan, unrelated finding, or unavailable audit result as proof that the corresponding check passed.

### Security Controls

- **Authentication:** None in the portal. Workstation access and evidence-store identity controls apply at their respective boundaries.
- **Authorization:** QA staff run checks and review evidence. The loopback binding is not user authentication; it limits network exposure and relies on the QA workstation access boundary.
- **Secrets Management:** No real application secrets. The fabricated value is not used by any authentication flow. Evidence-store or registry credentials are not part of the application or fixtures.
- **Encryption:** The portal does not persist data or send it off-host; built assets are served over loopback HTTP. Evidence protection at rest and in transit follows the restricted store's controls; confirm those controls under ARC-OQ-004.
- **Audit Logging:** Retain scan provenance and QA disposition in the evidence store. No portal activity logging or feedback-value logs.
- **Dependency/CVE Scanning:** Local audit using the locked dependency set; high and critical findings block handoff.
- **SBOM:** No separate SBOM required; use the committed npm lockfile as the dependency inventory.

## 11. Reliability, Performance, and Scalability

### ARD-OPS-001 — Detection Gate Correctness

- **Target:** A complete current scan detects three of three expected categories at the configured locations and rule IDs; no incomplete run passes.
- **Validation Method:** Run the gate with the current QA ruleset and test matching, unrelated findings, missing matches, invalid output, skipped fixtures, and scanner failure with synthetic reports.

### ARD-OPS-002 — Local-Only Browser Operation

- **Target:** Loading the built portal and submitting the form generate zero off-host browser requests and zero requests carrying either form value. Reload does not restore the submission.
- **Validation Method:** Observe requests and browser storage during a browser smoke test, then reload. No latency budget, load test, or multi-user capacity target applies.

### ARD-OPS-003 — Fixture Isolation

- **Target:** Zero fixture modules or assets in the build, zero fixture loads while using the form, and no fixture file retrievable from the acceptance host.
- **Validation Method:** Inspect the import graph and emitted files, check browser requests, and verify representative fixture paths return not found without returning fixture content.

## 12. Observability

- **Logging:** Local tooling reports scanner completion, run configuration, per-category outcomes, and diagnostic errors. Retain confidential evidence in EXT-002, not in the portal.
- **Metrics:** Record detected categories out of three and the final pass, fail, or incomplete outcome per acceptance run. No continuous metrics service.
- **Tracing:** No distributed tracing; correlate evidence using the recorded source, ruleset, manifest, and scanner versions.
- **Alerting:** No automatic alerts. Local command results and the QA handoff checklist surface failures and incomplete runs.
- **Sensitive Data Restrictions:** Do not log form values or real credentials. Treat raw scan reports and historical configuration as confidential security evidence.

## 13. Deployment Architecture

- **Environments:** QA workstation only; no shared staging or production environment.
- **Deployment Model:** Install from the committed lockfile, build the portal, and serve only the build directory on loopback. Run the scanner separately against the fixture directory.
- **CI/CD:** None. QA runs and records acceptance checks locally.
- **Configuration Management:** Version app build configuration, lockfile, manifest, and runbook. Record the local tool versions and scan configuration. Keep retained reports and historical evidence outside the repository.
- **Rollback:** Rebuild a previously accepted revision with its lockfile and manifest. Record the ruleset used and rerun the current gate before claiming acceptance; restoring a historical ruleset is for comparison only. No data rollback applies.
- **Infrastructure as Code:** Not applicable; no provisioned infrastructure.

## 14. Testing Architecture

Required test levels:

- **Unit tests:** Exercise matching and outcome classification using synthetic reports, including wrong paths, wrong rule IDs, unrelated findings, absent matches, and scan errors.
- **Integration tests:** Verify required fields, successful submission, and literal display of markup-like input. Inspect the built artifacts for fixture exclusion. Verify the checker handles the pinned Semgrep report format.
- **Contract tests:** Verify the manifest and scanner JSON contracts, including missing mappings and unsupported or malformed output. Confirm skipped expected files cannot pass.
- **End-to-end tests:** Smoke-test the loopback-served build: missing-field behavior, successful text preview, no off-host requests, no transmitted or persisted form values, reload reset, and fixture paths not retrievable.
- **Security tests:** Run the current QA ruleset and require three qualifying findings. Run the dependency audit and verify the fixture boundary without executing fixtures.
- **Performance tests, where applicable:** Check the browser request boundary described in ARD-OPS-002; no latency or load-test gate.

Minimum quality expectations:

- **Coverage Threshold:** Critical behaviors above must pass; no numeric code-coverage minimum.
- **Blocking Security Severity:** High and critical dependency findings block. Missing expected fixture findings and incomplete scan checks also block, regardless of rule severity.
- **Required Build/Lint Checks:** Successful locked install with `npm ci`, build, lint, automated portal and scan-gate checks, and browser smoke test. Retain acceptance evidence locally in the restricted QA evidence store.

## 15. Architecture Constraints

- ARC-CON-001 — Use React and JavaScript with Vite, npm, and a committed lockfile (CON-001, ARD-DEC-001).
- ARC-CON-002 — Only QA staff run and review checks on QA workstations. Serve built assets over loopback only; no CI integration or production deployment (CON-002, ARD-DEC-001).
- ARC-CON-003 — Fixtures stay separate from the build, host, and runtime and are never executed (CON-003, ARD-SEC-001).
- ARC-CON-004 — No backend, persistent feedback storage, feedback migration, or transfer of submitted values (PRD-NFR-002).
- ARC-CON-005 — Use the versioned local QA ruleset with telemetry disabled for acceptance. Original evidence is for comparison only (PRD-FR-003, ARD-DEC-002).
- ARC-CON-006 — Keep original and current evidence in the restricted store outside the repository under its confidential evidence and retention controls (ARD-DEC-003).
- ARC-CON-007 — No additional deadline, budget, or policy constraints were specified (CON-004).

## 16. Risks and Trade-offs

| ID | Risk/Trade-off | Impact | Mitigation |
|---|---|---|---|
| ARC-RISK-001 | Build copying or a broad document root exposes fixtures | Fixture isolation fails | Separate roots; inspect built artifacts and verify fixture paths are not retrievable |
| ARC-RISK-002 | Ruleset drift or an incorrect rule mapping changes acceptance results | False pass, false fail, or non-reproducible result | Version the manifest and ruleset; match rule IDs and locations; record scan provenance |
| ARC-RISK-003 | Original scan evidence does not establish equivalent coverage | Historical attribution is uncertain | Mark the category not comparable and report the current result independently |
| ARC-RISK-004 | A local check is omitted without CI enforcement | Incomplete QA handoff | Use the runbook checklist and retain results for each handoff gate |
| ARC-RISK-005 | Evidence is copied into the repository or shared beyond QA access | Confidential scan data is disclosed | Retain reports only in the restricted store and keep evidence out of build inputs and source control |

## 17. Open Architecture Questions

| ID | Question | Owner | Status | Decision/Due Date |
|---|---|---|---|---|
| ARC-OQ-001 | Which exact current QA rule IDs and expected source locations qualify for each fixture? | QA staff | Open | Before the first acceptance run |
| ARC-OQ-002 | Which Node.js, npm, React, Vite, and Semgrep versions, approved registry/service, static host, and browser test tooling are available on QA workstations? | Engineering Lead | Open | Before locking the toolchain and implementing the runbook |
| ARC-OQ-003 | Who owns and contributes to the ARD, who fills the named approval roles, and what version and dates should be recorded? | Solution Architect | Open | At document review; approval dates recorded on decision |
| ARC-OQ-004 | Who owns the evidence store, and how do QA staff verify its access, encryption, and applicable retention controls? | Security Reviewer | Open | Before retaining confidential scan evidence |
| ARC-OQ-005 | Confirm the proposed repository layout and internal classification for synthetic form values and fixture expectation configuration (assumptions). | Engineering Lead and Security Reviewer | Open | Before implementation handoff |

## 18. Feature Mapping

| Feature | Relevant Components | Decision IDs | Interface IDs | Security IDs |
|---|---|---|---|---|
| FEAT-001 | COMP-001, COMP-004 | ARD-DEC-001, ARD-DEC-004 | ARD-API-001 | ARD-SEC-001, ARD-SEC-002, ARD-SEC-003 |
| FEAT-002 | COMP-002, COMP-003 | ARD-DEC-002, ARD-DEC-003, ARD-DEC-004 | ARD-API-002 | ARD-SEC-001, ARD-SEC-002, ARD-SEC-003 |

## 19. Approval

| Role | Name | Decision | Date |
|---|---|---|---|
| Solution Architect | TBD (ARC-OQ-003) | Pending | TBD (ARC-OQ-003) |
| Security Reviewer | TBD (ARC-OQ-003) | Pending | TBD (ARC-OQ-003) |
| Engineering Lead | TBD (ARC-OQ-003) | Pending | TBD (ARC-OQ-003) |