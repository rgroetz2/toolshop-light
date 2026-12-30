---
workflowStatus: 'completed'
totalSteps: 5
stepsCompleted: ['step-01-detect-mode', 'step-02-load-context', 'step-03-risk-and-testability', 'step-04-coverage-plan', 'step-05-generate-output']
lastStep: 'step-05-generate-output'
nextStep: ''
lastSaved: '2026-12-30'
inputDocuments:
  - _bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md
  - _bmad-output/epic-returns-and-warranty-service/tickets/story-shoppers-submit-a-returns-or-warranty-request.md
  - README.md
  - AGENTS.md
  - Independent code review of the working tree, 2026-12-30 (findings recorded in test-design-progress-epic-returns-and-warranty-service.md)
  - server/app.js, server/service-requests.js, server/mailer.js, server/index.js
  - client/src/views/ServiceView.vue
  - tests/service-requests.test.js, tests/shop.test.js
  - risk-governance.md, probability-impact.md, test-levels-framework.md, test-priorities-matrix.md, nfr-criteria.md, library-integration-mandate.md, playwright-cli.md
---

# Test Design: Epic returns-and-warranty-service - Returns and Warranty Service

**Date:** 2026-12-30
**Author:** Murat (TEA agent)
**Status:** Draft

---

## Executive Summary

**Scope:** Epic-level test design for the one story in this epic: a guest submits a returns or warranty request, the app stores it for 48 hours, and Gmail delivers it to the service team.

**State of the code:** The feature is implemented in the working tree and is not committed. All 10 automated tests for it passed on 2026-12-30. They cover the server only.

**Risk Summary:**

- Total risks identified: 8
- High-priority risks (≥6): 2 (R-004, R-006)
- Critical categories: TECH

**Coverage Summary:**

- P0 scenarios: 0
- P1 scenarios: 14 (5 exist, 9 new; ~8-14 hours)
- P2/P3 scenarios: 10 (5 exist, 5 new; ~2-5 hours)
- **Total effort**: ~10-19 hours of a person's time (~0.3-0.5 weeks)

---

## Not in Scope

| Item | Reasoning | Mitigation |
| --- | --- | --- |
| Return or warranty eligibility, refunds, claims handling | Epic non-goal | None needed; the app only forwards the request |
| Gmail spam filtering and inbox placement | Outside the application's control | R-006 checks arrival in the real inbox once |
| Load and performance tests | The sources state no performance requirement | Listed under Unknown thresholds |
| Checkout, cart, and account features | Unchanged except for the new link on the order-confirmation page | `tests/shop.test.js` stays required |

---

## Risk Assessment

Each description names its source. "Code review" means the independent review of 2026-12-30.

### High-Priority Risks (Score ≥6)

| Risk ID | Category | Description | Probability | Impact | Score | Mitigation | Owner | Timeline |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R-004 | TECH | "`npm test` exercises the server API only; it is not a frontend test suite" (AGENTS.md, Known pitfalls). A change can break the form, its error state, or its entry links while every test passes. R-005 is a frontend defect that the suite did not detect. | 3 | 2 | 6 | Add Playwright and automate the form journeys | Dev | Before release |
| R-006 | TECH | "Real Gmail" delivery cannot be verified from the code (Code review; REQ-05, REQ-06, REQ-10). All checks so far used a stub or a local mail server. If Gmail rejects the login or message, no request reaches the service team. | 2 | 3 | 6 | Configure a test inbox and run the live check | Dev | Before release |

### Medium-Priority Risks (Score 3-4)

| Risk ID | Category | Description | Probability | Impact | Score | Mitigation | Owner |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R-001 | BUS | Response-time compliance is "Not measured for the local demo" and its target is "TBD" (Epic, OKR-1). The team cannot tell whether the epic meets its outcome. The user parked this on 2026-12-30. | 3 | 1 | 3 | Set target and baseline if the demo becomes a real service | Product owner |
| R-002 | DATA | The app deletes stored requests "at the next start if it was not running" (README). Personal details stay on disk longer than the 48 hours in REQ-13 while the app is stopped. | 2 | 2 | 4 | Automate the startup and timer cleanup checks; accept the delay for the local demo | Dev |
| R-003 | DATA | "The copy in the Gmail inbox is not deleted" (README). Personal details remain in the inbox with no stated limit. | 3 | 1 | 3 | Decide a retention rule for the inbox | Product owner |
| R-005 | BUS | The footer link "does not reopen the form after a successful submission" (Code review; REQ-03). The shopper must reload or leave the page to send a second request. The defect is open. | 3 | 1 | 3 | Fix the defect and add a regression test | Dev |

### Low-Priority Risks (Score 1-2)

| Risk ID | Category | Description | Probability | Impact | Score | Action |
| --- | --- | --- | --- | --- | --- | --- |
| R-007 | DATA | If Gmail accepts a message but "the connection drops before its reply", a retry "sends again" (Code review; REQ-05). The service team can receive the same request twice. | 1 | 2 | 2 | Document; the retry reuses the same Message-ID, so the duplicate is recognisable |
| R-008 | SEC | "No rate limit on the endpoint" (Code review). A script could flood the service inbox if the app were public. The server listens on `127.0.0.1` only. | 1 | 2 | 2 | Document; add a limit before any public exposure |

### Risk Category Legend

- **TECH**: Technical/Architecture (flaws, integration, scalability)
- **SEC**: Security (access controls, auth, data exposure)
- **PERF**: Performance (SLA violations, degradation, resource limits)
- **DATA**: Data Integrity (loss, corruption, inconsistency)
- **BUS**: Business Impact (UX harm, logic errors, revenue)
- **OPS**: Operations (deployment, config, monitoring)

---

## NFR Planning

**Purpose:** Capture epic-specific NFR thresholds, planned validation, and evidence expected for later `nfr-assess`. This is not a final evidence audit.

| NFR Category | Requirement / Threshold | Risk Link | Planned Validation | Evidence Needed |
| --- | --- | --- | --- | --- |
| Privacy | Delete stored details 48 hours after submission (REQ-13) | R-002 | Integration tests with expired and unexpired records | `npm test` report |
| Privacy | Retention in the Gmail inbox: UNKNOWN | R-003 | Manual check against the rule, once decided | Written retention decision |
| Reliability | A delivery failure never shows success (INV-2) and keeps the entered values (REQ-08) | R-004 | E2E failure and retry journey | Playwright report |
| Reliability | Exactly one email per request (REQ-05) | R-007 | API test with a dropped mail connection | `npm test` report |
| Security | Request limit: UNKNOWN | R-008 | API test, once a limit exists | `npm test` report |

**Unknown thresholds:** Gmail inbox retention, request rate limit, response-compliance target, and any response-time target for the form.

---

## Entry Criteria

- [ ] The R-005 fix is applied
- [ ] Playwright is installed with a browser
- [ ] Tests start the app with their own temporary `DB_FILE` and port
- [ ] For R-006 only: `.env` holds `GMAIL_USER`, `GMAIL_APP_PASSWORD`, and `SERVICE_EMAIL` for a test inbox

## Exit Criteria

- [ ] All P1 tests pass, or failures are triaged
- [ ] No open high-severity defects
- [ ] The R-006 live check is recorded with its date and result
- [ ] R-003 has a written decision

---

## Test Coverage Plan

P0 through P3 state priority, not when a test runs. "Exists" means the test is in `tests/service-requests.test.js` and passed on 2026-12-30. "New" means planned.

### P0 (Critical)

**Criteria**: Critical business, security, data-integrity, or compliance impact with no safe workaround. Risk score is supporting evidence and is not a required condition.

| Requirement | Test Level | Risk Link | Test Count | Owner | Notes |
| --- | --- | --- | --- | --- | --- |

No scenario meets both P0 conditions. The sources describe a local demo that takes no payment, and they document no critical consequence. Reassess R-002, R-003, and R-008 before real customer data is used.

**Total P0**: 0 tests

### P1 (High)

**Criteria**: Core, frequent, or complex behavior with material user reach and a limited workaround. Risk score is supporting evidence and is not a required condition.

| Requirement | Test Level | Risk Link | Test Count | Owner | Notes |
| --- | --- | --- | --- | --- | --- |
| REQ-01, REQ-03, REQ-04, REQ-06, REQ-07, REQ-08, REQ-09, INV-1, INV-2: form journeys as a guest | E2E | R-004 | 5 | Dev | New. A frontend break crosses the user journey: E2E. (1) From the footer, submit without an order number and see the two-business-day confirmation. (2) From the order-confirmation page, open the form. (3) With name, email, or message empty, submitting sends no request. (4) When delivery fails, an error appears, no success appears, and all values remain; a retry then succeeds. (5) The form has no file input. Workaround: none in the shop; the form is the only service contact. |
| REQ-05, REQ-06, REQ-10: delivery through real Gmail | E2E | R-006 | 2 | Dev | New, manual. App and Gmail are separate systems: E2E. (1) One submission: exactly one email reaches `SERVICE_EMAIL`, a reply goes to the shopper's address, and the shopper's inbox has no receipt. (2) With a wrong app password, the form shows the delivery error. Use only test addresses. |
| REQ-13: cleanup at startup and while running | Integration | R-002 | 2 | Dev | New. Late deletion crosses the owned database: Integration. (1) Start `server/index.js` with one expired and one unexpired record; only the expired one is deleted. (2) A record that expires while the app runs is deleted by the 60-second timer. Workaround: start the app. |
| REQ-13: 48-hour boundary | Integration | - | 1 | Dev | Exists. The record is present 1 ms before 48 hours and deleted at 48 hours. |
| REQ-05, REQ-12: store and send once | API | - | 1 | Dev | Exists. |
| REQ-01: reject missing or invalid details | API | - | 1 | Dev | Exists. Eight invalid inputs; nothing is stored or sent. |
| REQ-07, REQ-05: failed delivery, then retry | API | - | 1 | Dev | Exists. The retry sends one email and keeps one record. |
| REQ-05: repeated and simultaneous submissions | API | - | 1 | Dev | Exists. |

**Total P1**: 14 tests (5 exist, 9 new), ~8-14 hours

### P2 (Medium)

**Criteria**: Secondary behavior with narrower user reach and an acceptable workaround. Risk score is supporting evidence and is not a required condition.

| Requirement | Test Level | Risk Link | Test Count | Owner | Notes |
| --- | --- | --- | --- | --- | --- |
| REQ-03: footer link after a successful submission | E2E | R-005 | 1 | Dev | New. Footer, route, and form form one user journey: E2E. After the confirmation appears, the footer link opens an empty form. This test fails until the defect is fixed. Workaround: reload the page. |
| REQ-05: mail connection drops after acceptance | API | R-007 | 1 | Dev | New. The failure crosses the mail service contract: API. A local mail server accepts the message and closes the connection before replying. The first request returns 502; the retry carries the same Message-ID. Workaround: the team ignores the duplicate. |
| Repeated submissions from one client | API | R-008 | 1 | Dev | New; blocked until a limit is chosen (UNKNOWN). The missing control sits at the HTTP endpoint: API. Requests above the limit are rejected and send no email. Workaround: the server listens on `127.0.0.1` only. |
| Inbox copy after the app deletes its record | E2E | R-003 | 1 | Product owner | New, manual; blocked until a retention rule is decided (UNKNOWN). The data spans app and Gmail: E2E. Compare the inbox with the rule. Workaround: delete the email by hand. |
| REQ-02: no order number | API | - | 1 | Dev | Exists. |
| Longest allowed message | API | - | 1 | Dev | Exists. 4000 characters of `€`. |
| Changed details under a used request ID | API | - | 1 | Dev | Exists. Returns 409. |
| REQ-10: only the service inbox is addressed | Unit | - | 1 | Dev | Exists. |
| Missing mail settings | Unit | - | 1 | Dev | Exists. |

**Total P2**: 9 tests (5 exist, 4 new), ~2-4 hours

### P3 (Low)

**Criteria**: Rare, cosmetic, or experimental behavior with minimal impact and an easy workaround. Risk score is supporting evidence and is not a required condition.

| Requirement | Test Level | Risk Link | Test Count | Owner | Notes |
| --- | --- | --- | --- | --- | --- |
| REQ-11, OKR-1: response-time share | E2E | R-001 | 1 | Product owner | New, manual. The measure spans the app's email and the team's replies: E2E. From receipt and first-reply timestamps in the test inbox, calculate the share answered within two business days. No pass threshold exists (TBD). Workaround: review the inbox by hand. |

**Total P3**: 1 test, ~0.25-1 hours

---

## Execution Strategy

**Philosophy:** Run every functional scenario in pull requests while the suite stays under 15 minutes. Defer only work that needs an external account or a person.

- **Pull request:** All automated API, Integration, Unit, and E2E tests. Playwright runs in parallel. The repository has no CI pipeline yet, so run them locally until one exists.
- **Nightly:** None.
- **Weekly:** None. Run the manual Gmail checks before a release and after a change to `server/mailer.js` or the mail settings.

---

## Resource Estimates

### Test Development Effort

Hours are a person's effort for new tests only, based on the template's rates per test plus setup time.

| Priority | Count | Hours/Test | Total Hours | Notes |
| --- | --- | --- | --- | --- |
| P0 | 0 | - | - | No scenario qualifies |
| P1 | 9 new | ~1.0 | ~8-14 | Includes Playwright setup and the Gmail test inbox |
| P2 | 4 new | ~0.5 | ~2-4 | Two scenarios wait for a decision |
| P3 | 1 new | ~0.25 | ~0.25-1 | Manual |
| **Total** | **14 new** | **-** | **~10-19** | **~0.3-0.5 weeks** |

### Prerequisites

**Test Data:**

- A new request ID per test
- Expired and unexpired records inserted into a temporary database

**Tooling:**

- `@playwright/test` for the E2E tests (not installed)
- `@seontechnologies/playwright-utils`: enabled in the TEA config but not installed. Recommended with the Playwright setup.
- A local mail server that can accept, reject, or drop a message, for the failure tests

**Environment:**

- Node.js >=22.12
- A free port other than 3000 and 5173
- A Gmail test account with an app password, for R-006

---

## Quality Gate Criteria

### Pass/Fail Thresholds

- **P0 pass rate**: 100% (currently no P0 tests)
- **P1 pass rate**: ≥95% (waivers required for failures)
- **P2/P3 pass rate**: ≥90% (informational; blocked scenarios excluded)
- **High-risk mitigations**: 100% complete or approved waivers

### Coverage Targets

- **Requirements**: every requirement and invariant has at least one passing scenario, except REQ-11, which is manual
- **Critical paths**: ≥80%

### Non-Negotiable Requirements

- [ ] No high-risk (≥6) items unmitigated
- [ ] No delivery failure shows a success message (INV-2)
- [ ] Planned NFR evidence exists, or `nfr-assess` has documented concerns or waivers

---

## Mitigation Plans

### R-004: No automated frontend tests (Score: 6)

**Mitigation Strategy:** Set up Playwright with `/bmad-tea-framework`. Then automate the five form journeys and the R-005 regression with `/bmad-tea-automate`.
**Owner:** Dev
**Timeline:** Before release
**Status:** Planned
**Verification:** The new tests pass, and at least one fails when the form's error message is removed on purpose.

### R-006: Real Gmail delivery unverified (Score: 6)

**Mitigation Strategy:** Create `.env` from `.env.example` with a test inbox. Submit one request with test addresses. Repeat with a wrong app password.
**Owner:** Dev
**Timeline:** Before release
**Status:** Planned
**Verification:** Exactly one email arrives, no receipt is sent, and the wrong password produces the delivery error.

---

## Assumptions and Dependencies

### Assumptions

1. The app stays a local demo that listens on `127.0.0.1`.
2. One server process handles all requests. The protection against simultaneous duplicates is held in memory.
3. No real customer data is submitted before R-003 is decided.

### Dependencies

1. R-005 fix - Required before its regression test can pass
2. Gmail test account and app password - Required before the R-006 check
3. Inbox retention rule and request limit - Required before the R-003 and R-008 scenarios can run

### Risks to Plan

- **Risk**: No Gmail test account becomes available
  - **Impact**: Delivery stays unproven, and R-006 stays open
  - **Contingency**: Release only with a written waiver

---

## Follow-on Workflows (Manual)

- Run `/bmad-tea-framework` to set up Playwright.
- Run `/bmad-tea-automate` in expand mode for the new P1 and P2 tests, because the feature already exists. Red mode is not needed, because there are no P0 scenarios.

---

## Approval

**Test Design Approved By:**

- [ ] Product owner: Date:
- [ ] Dev: Date:

**Comments:**

---

## Interworking & Regression

| Service/Component | Impact | Regression Scope |
| --- | --- | --- |
| **Order confirmation page** | Gains a link to the form | `tests/shop.test.js` (6 tests) and P1 journey 2 |
| **Shared footer** | Gains a link beside "Version" | P1 journey 1 and the R-005 test |
| **SQLite database** | Gains the `service_requests` table | `tests/shop.test.js` and the cleanup tests |
| **Start scripts** | Read `.env` when it exists | R-006 live check |

---

## Appendix

### Knowledge Base References

- `risk-governance.md` - Risk classification framework
- `probability-impact.md` - Risk scoring methodology
- `test-levels-framework.md` - Test level selection
- `test-priorities-matrix.md` - P0-P3 prioritization
- `nfr-criteria.md` - NFR planning

### Related Documents

- PRD: none
- Epic: `_bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md`
- Story: `_bmad-output/epic-returns-and-warranty-service/tickets/story-shoppers-submit-a-returns-or-warranty-request.md`
- Architecture: none
- Tech Spec: none

---

**Generated by**: BMad TEA Agent - Test Architect Module
**Workflow**: `bmad-tea-test-design`
