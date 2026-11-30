# Product Requirements Document (PRD)

## Document Metadata

- **Product/Application:** Employee Feedback Portal — Semgrep QA Harness
- **Document ID:** PRD-EFP
- **Version:** TBD
- **Status:** Draft
- **Owner:** TBD
- **Contributors:** TBD
- **Last Updated:** TBD

---

## 1. Executive Summary

Build a one-page React Employee Feedback Portal and a separate set of static-analysis fixtures for a small business in education. QA will use the portal to verify safe form behavior and the fixtures to investigate known missed Semgrep findings. The current QA ruleset must detect all three expected findings; the original scan output and recorded configuration serve as historical evidence, not as the pass gate.

## 2. Problem Statement

QA has known missed findings in a prior Semgrep scan. To investigate them, QA needs identifiable test cases and a way to compare current detections against the original scan without introducing intentionally vulnerable behavior into the running portal.

## 3. Product Vision

QA can run a local check, tell which expected findings are present or missing, and verify that the runnable portal keeps feedback local and treats it only as text.

## 4. Goals and Success Measures

### 4.1 Goals

- Use the original Semgrep output and recorded configuration to document the known misses and compare them with current results.
- Require the current QA ruleset to detect all three expected fixture categories.
- Keep intentionally vulnerable test patterns out of the runnable portal.

### 4.2 Success Measures

| ID | Measure | Baseline | Target | Measurement Method |
|---|---|---|---|---|
| KPI-001 | Expected fixture categories detected | Known misses in the original scan; use its output and recorded configuration to determine which categories were covered | 3 of 3 with the current QA ruleset | Match current findings to expected fixture locations and rules. Record a historical category as not comparable if the original evidence did not cover an equivalent case. |

## 5. Scope

### 5.1 In Scope

- A single-page React/JavaScript form with required name and feedback fields, a confirmation, and a plain-text preview.
- Clearly marked scan-only fixtures for a fake hardcoded secret, unsanitized `dangerouslySetInnerHTML` with synthetic user-controlled data, and `eval()` with synthetic user-controlled data.
- A workstation-only Semgrep workflow for QA staff to run the current ruleset and compare results with the original scan evidence.

### 5.2 Out of Scope

- Production deployment, employee rollout, backend submission, and persistent feedback storage.
- CI integration, real credentials, exploit payloads, and execution of the scan-only fixtures.

## 6. Personas and Users

### PERSONA-001 — QA Staff

- **Description:** The only users who run the checks and review the findings. They exercise the portal with test data.
- **Primary Need:** Determine whether the current QA ruleset detects each expected finding and compare those results with the prior scan.
- **Key Pain Point:** The prior scan missed findings, and a scan that completes successfully does not by itself show that the expected patterns were detected.

## 7. Assumptions and Dependencies

### Assumptions

- ASM-001 — A fresh page load starts with an empty form (assumption consistent with no persistent feedback storage).

### Dependencies

- DEP-001 — QA has access to Semgrep and the current QA ruleset on its workstations.
- DEP-002 — Historical comparison requires the original scan output and recorded configuration. Missing evidence must be recorded, not replaced with a guessed baseline.

## 8. Functional Requirements

### PRD-FR-001 — Submit and Preview Feedback

- **Priority:** Must
- **Feature:** FEAT-001
- **Persona:** PERSONA-001

**Requirement**

The system shall provide a one-page form with labeled, required name and feedback fields. A valid submission shall display a confirmation and preview both submitted values as text.

**Business Rationale**

QA needs a working form to verify the difference between the safe user flow and the separate scan-only test cases.

**Acceptance Criteria**

1. Submitting with either field empty prevents submission, identifies the missing field, and does not display a new success confirmation or preview.
2. Submitting both fields displays a confirmation and a preview containing the submitted name and feedback.
3. Submitting markup-like text displays the characters literally; the preview does not create elements from the submitted value or evaluate it as code.

---

### PRD-FR-002 — Provide Labeled Scan-Only Fixtures

- **Priority:** Must
- **Feature:** FEAT-002
- **Persona:** PERSONA-001

**Requirement**

The system shall provide three identifiable test cases in a separate directory: a fake hardcoded secret, an unsafe HTML pattern involving `dangerouslySetInnerHTML`, and an unsafe evaluation pattern involving `eval()`. The latter two represent synthetic user-controlled data flows for static scanning only and are not connected to the portal form.

**Acceptance Criteria**

1. QA can locate each category independently, and each fixture is labeled “Intentionally vulnerable QA test code — scan only. Do not run.”
2. The credential-like value is fabricated, is not used for authentication, and does not grant access to any service.
3. Semgrep can scan the fixture directory directly without launching the portal or executing a fixture.

### PRD-FR-003 — Evaluate Findings Against Historical Evidence

- **Priority:** Must
- **Feature:** FEAT-002
- **Persona:** PERSONA-001

**Requirement**

The system shall provide a documented local workflow that uses the current QA ruleset for the pass check and the original scan output and recorded configuration for comparison only.

**Acceptance Criteria**

1. QA can record the current Semgrep version, ruleset identifier or version, and scan configuration alongside the result for each category.
2. A completed scan passes only when all three expected findings match their fixture locations and accepted rule IDs. Unrelated findings do not substitute for missing matches. A missing match fails the check; a scan error is reported separately as an incomplete check and cannot pass.
3. The comparison identifies which historical misses are now detected and which remain undetected. If the original evidence does not establish equivalent coverage, the comparison records the relevant category as not comparable without changing the current pass result.

## 9. Non-Functional Requirements

### PRD-NFR-001 — Isolate Fixtures from the Portal

- **Category:** Security
- **Priority:** Must

**Requirement**

The system shall exclude the fixture directory from the portal's build and runtime. The portal shall neither interpret feedback as HTML nor execute it as JavaScript.

**Acceptance Criteria**

1. Inspection of the app's import graph and built output finds no fixture modules or copied fixture assets.
2. Opening and submitting the form does not load or execute any fixture. The Semgrep workflow does not execute the fixtures either.

### PRD-NFR-002 — Keep Feedback Browser-Local

- **Category:** Privacy
- **Priority:** Must

**Requirement**

The system shall hold submitted values only in the current page's memory and shall not transmit or persist them.

**Acceptance Criteria**

1. Submitting the form sends no request containing either field value and writes neither value to persistent browser storage.
2. Reloading the page does not restore the submission or preview.

## 10. User Journeys

### JOURNEY-001 — Verify Form Behavior

1. QA opens the portal and attempts to submit with a required field empty.
2. QA fills both fields with test data, including markup-like feedback, and submits again.
3. QA verifies the confirmation and literal preview, then reloads and verifies the submission is gone.

**Related Requirements:** PRD-FR-001, PRD-NFR-001, PRD-NFR-002

### JOURNEY-002 — Check Semgrep Coverage

1. QA reviews the original scan output and recorded configuration to identify the known misses.
2. QA scans the isolated fixtures on a workstation with the current QA ruleset and checks each expected finding.
3. QA records the pass or non-pass outcome separately from the historical comparison.

**Related Requirements:** PRD-FR-002, PRD-FR-003, PRD-NFR-001

## 11. Feature Breakdown

### FEAT-001 — Feedback Form

- **Summary:** One-page React form with required fields and a browser-local, plain-text preview.
- **Priority:** Must
- **Related Requirements:** PRD-FR-001, PRD-NFR-001, PRD-NFR-002
- **Expected Spec File:** `specs/FEAT-001-feedback-form.spec.md`

### FEAT-002 — Semgrep QA Harness

- **Summary:** Isolated static-analysis fixtures, a local pass check, and a historical comparison procedure.
- **Priority:** Must
- **Related Requirements:** PRD-FR-002, PRD-FR-003, PRD-NFR-001
- **Expected Spec File:** `specs/FEAT-002-semgrep-qa-harness.spec.md`

## 12. Constraints

- CON-001 — Use React and JavaScript for the one-page portal.
- CON-002 — QA staff run scans and review results on QA workstations only; there is no CI integration.
- CON-003 — Keep scan-only fixtures in a separate directory excluded from the application build.
- CON-004 — No additional deadline, budget, or policy constraints were specified.

## 13. Risks

| ID | Risk | Impact | Likelihood | Mitigation |
|---|---|---|---|---|
| RISK-001 | A fixture is accidentally included in the app | High | Not assessed | Check the app import graph, build output, and browser loading behavior. |
| RISK-002 | The original scan evidence does not establish equivalent coverage | Medium | Not assessed | Mark affected categories as not comparable rather than reporting an unsupported historical miss. |
| RISK-003 | The current ruleset changes and results no longer match the last workstation run | Medium | Not assessed | Record the Semgrep version, ruleset identifier or version, and scan configuration with each result. |

## 14. Open Questions

| ID | Question | Owner | Status | Decision/Due Date |
|---|---|---|---|---|
| OQ-001 | Which exact rule IDs in the current QA ruleset count as a match for each fixture category? | QA staff | Open | Before the first acceptance run |

## 15. Release and Rollout Considerations

- **Target Release:** QA-only workstation delivery; no release date specified.
- **Rollout Approach:** Make the portal, separate fixture directory, and scan instructions available to QA staff only. No production deployment or CI rollout.
- **Migration Considerations:** No feedback data migration. Retain the original scan output and configuration for comparison.
- **Training/Support Considerations:** Provide a short local runbook covering build exclusion, scan execution, expected findings, and the distinction between a missing finding and an incomplete scan.

## 16. Definition of Product Success

The product is successful when:

- The current QA ruleset detects all three expected fixture categories, and QA documents the comparison with the original scan evidence.
- All Must-priority requirements are accepted.
- QA verifies that form input is rendered only as text, stays browser-local, and cannot reach the scan-only fixtures.

## 17. Approval

| Role | Name | Decision | Date |
|---|---|---|---|
| Product Owner | TBD | Pending | TBD |
| Business Sponsor | TBD | Pending | TBD |