---
runScope: 'epic'
runKey: "epic-returns-and-warranty-service"
targetType: 'epic'
targetId: "returns-and-warranty-service"
targetLabel: "Epic: Returns and Warranty Service"
workflowStatus: 'completed'
stepsCompleted: ['step-01-load-context', 'step-02-discover-tests', 'step-03-map-criteria', 'step-04-analyze-gaps', 'step-05-gate-decision']
lastStep: 'step-05-gate-decision'
lastSaved: '2026-12-30'
workflowType: 'testarch-trace'
inputDocuments: ["_bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md","_bmad-output/epic-returns-and-warranty-service/tickets/story-shoppers-submit-a-returns-or-warranty-request.md","_bmad-output/test-artifacts/test-design/test-design-epic-returns-and-warranty-service.md","_bmad-output/test-artifacts/nfr/nfr-assessment-epic-returns-and-warranty-service.md"]
coverageBasis: 'acceptance_criteria'
oracleConfidence: 'high'
oracleResolutionMode: 'formal_requirements'
oracleSources: ["_bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md","_bmad-output/epic-returns-and-warranty-service/tickets/story-shoppers-submit-a-returns-or-warranty-request.md","_bmad-output/test-artifacts/test-design/test-design-epic-returns-and-warranty-service.md"]
externalPointerStatus: 'not_used'
collectionStatus: 'COLLECTED'
sourceSha: 'a83971c3cc489f7350ea6f55a1d0c7963422a412'
tempCoverageMatrixPath: "/private/tmp/claude-501/s/553149726888/scratchpad/tea-trace-coverage-matrix-epic-returns-and-warranty-service-2026-12-30T17-55-26-568Z.json"
oracleGranularity: 'criteria'
oracleLedger:
  - {"id":"REQ-01","requirement":"WHEN a shopper opens the request form, the form shall require a name, an email address, and a request message.","priority":"P1","priorityBasis":"inferred","source":"_bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md:38"}
  - {"id":"REQ-02","requirement":"WHEN a shopper submits a request, the form shall allow the order number to be empty.","priority":"P2","priorityBasis":"inferred","source":"_bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md:39"}
  - {"id":"REQ-03","requirement":"The storefront shall provide an entry point to the request form in the shared footer.","priority":"P1","priorityBasis":"inferred","source":"_bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md:40"}
  - {"id":"REQ-04","requirement":"The storefront shall provide an entry point to the request form on the order-confirmation page.","priority":"P1","priorityBasis":"inferred","source":"_bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md:41"}
  - {"id":"REQ-05","requirement":"WHEN a shopper submits valid request details, the system shall deliver one request email to the configured service-team destination.","priority":"P1","priorityBasis":"inferred","source":"_bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md:42"}
  - {"id":"REQ-06","requirement":"WHEN email delivery succeeds, the storefront shall display an on-screen confirmation that states the expected first human response is within two business days.","priority":"P1","priorityBasis":"inferred","source":"_bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md:43"}
  - {"id":"REQ-07","requirement":"IF email delivery fails, THEN the storefront shall display an error instead of a success confirmation.","priority":"P1","priorityBasis":"inferred","source":"_bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md:44"}
  - {"id":"REQ-08","requirement":"IF email delivery fails, THEN the storefront shall retain the entered form values for retry.","priority":"P1","priorityBasis":"inferred","source":"_bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md:45"}
  - {"id":"REQ-09","requirement":"The request form shall not support file attachments.","priority":"P1","priorityBasis":"inferred","source":"_bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md:46"}
  - {"id":"REQ-10","requirement":"The system shall not send the shopper a receipt email for a submitted request.","priority":"P1","priorityBasis":"inferred","source":"_bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md:47"}
  - {"id":"REQ-11","requirement":"WHEN the service team reviews requests, the team shall be able to calculate the share receiving a first human response within two business days from request-received and first-response timestamps.","priority":"P3","priorityBasis":"inferred","source":"_bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md:48"}
  - {"id":"REQ-12","requirement":"WHEN a valid request is submitted, the application shall store its details with the submission timestamp.","priority":"P1","priorityBasis":"inferred","source":"_bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md:49"}
  - {"id":"REQ-13","requirement":"WHEN 48 hours have elapsed after submission, the application shall delete the stored request details.","priority":"P1","priorityBasis":"inferred","source":"_bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md:50"}
  - {"id":"INV-1","requirement":"The returns and warranty request flow shall be available without shopper authentication.","priority":"P1","priorityBasis":"inferred","source":"_bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md:33"}
  - {"id":"INV-2","requirement":"IF email delivery fails, THEN the storefront shall not indicate that the request was delivered.","priority":"P1","priorityBasis":"inferred","source":"_bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md:34"}
---

# Traceability Matrix & Gate Decision - Epic: Returns and Warranty Service

**Date:** 2026-12-30
**Evaluator:** Murat (TEA agent), who also wrote `tests/service-requests.test.js`
**Coverage Oracle:** the epic's 13 requirements and 2 invariants
**Oracle Confidence:** high

## Gate Decision: FAIL ❌

**Rationale:** Overall coverage is 13% (minimum: 80%). Significant gaps exist.

The feature's server tests all pass, but nothing tests the pages. The epic is mostly about what the shopper sees, so 2 of 15 items are fully proven, 7 partly, and 6 not at all. The gate measures proof by repeatable tests. It does not say that the feature is broken.

### What would change the decision

| After adding | Overall | P1 | Gate |
| --- | --- | --- | --- |
| Nothing (today) | 2/15 (13%) | 2/13 (15%) | FAIL |
| The 5 planned guest E2E journeys | 12/15 (80%) | 11/13 (84%) | CONCERNS |
| Those, plus the 2 planned cleanup tests for REQ-13 | 13/15 (86%) | 12/13 (92%) | PASS |

This assumes that the new tests pass and fully prove their items. REQ-05 and REQ-11 would stay open.

## Coverage Summary

| Priority | Total | FULL | Coverage | Status |
| --- | --- | --- | --- | --- |
| P0 | 0 | 0 | n/a | No items |
| P1 | 13 | 2 | 15% | ❌ FAIL |
| P2 | 1 | 0 | 0% | Informational |
| P3 | 1 | 0 | 0% | Informational |
| **Total** | **15** | **2** | **13%** | ❌ FAIL |

Thresholds are the skill defaults: P0 100%, P1 target 90% and minimum 80%, overall minimum 80%.

| ID | Name | Priority | Coverage |
| --- | --- | --- | --- |
| REQ-01 | Required contact details | P1 | PARTIAL ⚠️ |
| REQ-02 | Optional order number | P2 | PARTIAL ⚠️ |
| REQ-03 | Footer entry point | P1 | NONE ❌ |
| REQ-04 | Confirmation entry point | P1 | NONE ❌ |
| REQ-05 | Email delivery | P1 | PARTIAL ⚠️ |
| REQ-06 | Successful delivery confirmation | P1 | NONE ❌ |
| REQ-07 | Delivery failure message | P1 | PARTIAL ⚠️ |
| REQ-08 | Retry details | P1 | NONE ❌ |
| REQ-09 | No attachments | P1 | NONE ❌ |
| REQ-10 | No receipt email | P1 | FULL ✅ |
| REQ-11 | Response-time measurement | P3 | NONE ❌ |
| REQ-12 | Request storage | P1 | FULL ✅ |
| REQ-13 | Automatic deletion | P1 | PARTIAL ⚠️ |
| INV-1 | Guest access | P1 | PARTIAL ⚠️ |
| INV-2 | Delivery honesty | P1 | PARTIAL ⚠️ |

### How to read this

- **Priorities are inferred.** The epic states none. They come from the test design, which decided on no P0 for this local demo. The general priority guide would rate deleting personal data (REQ-13) as P0. That would also give FAIL.
- **The traced code is not committed.** The JSON files name commit `a83971c`, but the feature exists only in the working tree on top of it.
- **Earlier browser and cleanup checks do not count.** The NFR audit saw the error, the confirmation, the kept name and message, and the timed cleanup work once each. Those runs are not recorded in `live-verification-results.json`, and nobody can repeat them automatically. Recorded runs would count, but items that rest only on them cap the gate at CONCERNS.

## Traceability Matrix

#### REQ-01 (P1): WHEN a shopper opens the request form, the form shall require a name, an email address, and a request message.

- **Coverage:** PARTIAL ⚠️
- **Source:** `_bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md:38`
- **Priority basis:** inferred from the test design
- **Tests:**
  - `tests/service-requests.test.js:62` "rejects missing or invalid details without storing or sending them" (API)
    - `tests/service-requests.test.js:73`: the server answers 400 when name, email, or message is empty
    - `tests/service-requests.test.js:75`: nothing is stored
    - `tests/service-requests.test.js:76`: nothing is sent
- **Gaps:**
  - The form itself is never opened in a test. Removing `required` from a field would go unnoticed.
- **Recommendation:** E2E: given a guest on the form, when name, email, or message is empty, then submitting sends no request.

#### REQ-02 (P2): WHEN a shopper submits a request, the form shall allow the order number to be empty.

- **Coverage:** PARTIAL ⚠️
- **Source:** `_bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md:39`
- **Priority basis:** inferred from the test design
- **Tests:**
  - `tests/service-requests.test.js:56` "accepts a request without an order number" (API)
    - `tests/service-requests.test.js:57`: accepted with the order number absent
    - `tests/service-requests.test.js:58`: accepted with the order number empty
    - `tests/service-requests.test.js:59`: both requests are sent
- **Gaps:**
  - The server accepts it, but no test shows that the form lets the shopper submit with the field empty.
- **Recommendation:** E2E: leave the order number empty in the footer journey of REQ-03; no separate test is needed.

#### REQ-03 (P1): The storefront shall provide an entry point to the request form in the shared footer.

- **Coverage:** NONE ❌
- **Source:** `_bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md:40`
- **Priority basis:** inferred from the test design
- **Tests:** none
- **Gaps:**
  - No test opens the footer.
  - Known open defect R-005: after a successful submission, the footer link does not reopen the form.
- **Recommendation:** E2E: given a guest on any page, when they follow the footer link, then the form opens. Fix R-005 and add its regression test.

#### REQ-04 (P1): The storefront shall provide an entry point to the request form on the order-confirmation page.

- **Coverage:** NONE ❌
- **Source:** `_bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md:41`
- **Priority basis:** inferred from the test design
- **Tests:** none
- **Gaps:**
  - No test opens the order-confirmation page.
- **Recommendation:** E2E: given a completed guest order, when the shopper follows the link on the confirmation page, then the form opens.

#### REQ-05 (P1): WHEN a shopper submits valid request details, the system shall deliver one request email to the configured service-team destination.

- **Coverage:** PARTIAL ⚠️
- **Source:** `_bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md:42`
- **Priority basis:** inferred from the test design
- **Tests:**
  - `tests/service-requests.test.js:44` "stores a guest request with its timestamp and sends one email" (API)
    - `tests/service-requests.test.js:47`: one email is handed over for sending
    - `tests/service-requests.test.js:48`: it carries the shopper's message
  - `tests/service-requests.test.js:84` "reports a failed delivery and delivers the retry without a second record" (API)
    - `tests/service-requests.test.js:94`: a retry after a failure sends one email in total
  - `tests/service-requests.test.js:98` "sends one email when a delivered request is repeated or submitted twice at once" (API)
    - `tests/service-requests.test.js:107`: repeated and simultaneous submissions send one email
  - `tests/service-requests.test.js:125` "addresses the email only to the service inbox, with replies to the shopper" (Unit)
    - `tests/service-requests.test.js:135`: the email is addressed to the given service address
- **Gaps:**
  - Sending is replaced by a stub. No test runs the real mail transport or shows that `SERVICE_EMAIL` becomes the recipient.
  - No automated test covers the dropped connection for which the NFR audit recorded two emails (R-007).
- **Recommendation:** API test against a local mail server for recipient and dropped connection, plus the planned manual Gmail check (R-006). The product owner also needs to decide on rare duplicates.

#### REQ-06 (P1): WHEN email delivery succeeds, the storefront shall display an on-screen confirmation that states the expected first human response is within two business days.

- **Coverage:** NONE ❌
- **Source:** `_bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md:43`
- **Priority basis:** inferred from the test design
- **Tests:** none
- **Gaps:**
  - No test checks the confirmation text. The API success response only triggers it.
- **Recommendation:** E2E: given delivery succeeds, when a guest submits, then the page states a reply within two business days.

#### REQ-07 (P1): IF email delivery fails, THEN the storefront shall display an error instead of a success confirmation.

- **Coverage:** PARTIAL ⚠️
- **Source:** `_bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md:44`
- **Priority basis:** inferred from the test design
- **Tests:**
  - `tests/service-requests.test.js:84` "reports a failed delivery and delivers the retry without a second record" (API)
    - `tests/service-requests.test.js:88`: the server answers 502 when delivery fails
    - `tests/service-requests.test.js:89`: the response carries an error message
    - `tests/service-requests.test.js:90`: the response does not claim delivery
- **Gaps:**
  - No test shows that the page displays the error and hides the confirmation.
- **Recommendation:** E2E: given delivery fails, when a guest submits, then the error appears and the confirmation does not.

#### REQ-08 (P1): IF email delivery fails, THEN the storefront shall retain the entered form values for retry.

- **Coverage:** NONE ❌
- **Source:** `_bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md:45`
- **Priority basis:** inferred from the test design
- **Tests:** none
- **Gaps:**
  - No test checks that the form keeps its values. The API retry test resends its own data, so it says nothing about the form.
- **Recommendation:** E2E: extend the REQ-07 test to check that all four values remain and that a retry succeeds.

#### REQ-09 (P1): The request form shall not support file attachments.

- **Coverage:** NONE ❌
- **Source:** `_bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md:46`
- **Priority basis:** inferred from the test design
- **Tests:** none
- **Gaps:**
  - No test checks that the form has no file input.
- **Recommendation:** E2E: assert that the form contains no file input.

#### REQ-10 (P1): The system shall not send the shopper a receipt email for a submitted request.

- **Coverage:** FULL ✅
- **Source:** `_bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md:47`
- **Priority basis:** inferred from the test design
- **Tests:**
  - `tests/service-requests.test.js:44` "stores a guest request with its timestamp and sends one email" (API)
    - `tests/service-requests.test.js:47`: a submission sends only one email
  - `tests/service-requests.test.js:125` "addresses the email only to the service inbox, with replies to the shopper" (Unit)
    - `tests/service-requests.test.js:135`: that email goes to the service inbox
    - `tests/service-requests.test.js:136`: there is no copy recipient
    - `tests/service-requests.test.js:137`: there is no blind copy recipient
- **Note:** Both facts together rule out a receipt. The planned Gmail check (R-006) remains a useful confirmation.
- **Recommendation:** None required.

#### REQ-11 (P3): WHEN the service team reviews requests, the team shall be able to calculate the share receiving a first human response within two business days from request-received and first-response timestamps.

- **Coverage:** NONE ❌
- **Source:** `_bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md:48`
- **Priority basis:** inferred from the test design
- **Tests:** none
- **Gaps:**
  - The test plan makes this a manual check, and no result is recorded. No test checks that the email contains the received time.
- **Recommendation:** Record the manual inbox calculation once. Optionally assert the `Eingegangen` line in the email test.

#### REQ-12 (P1): WHEN a valid request is submitted, the application shall store its details with the submission timestamp.

- **Coverage:** FULL ✅
- **Source:** `_bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md:49`
- **Priority basis:** inferred from the test design
- **Tests:**
  - `tests/service-requests.test.js:44` "stores a guest request with its timestamp and sends one email" (API)
    - `tests/service-requests.test.js:49`: one record exists
    - `tests/service-requests.test.js:50`: name
    - `tests/service-requests.test.js:51`: email
    - `tests/service-requests.test.js:52`: order number
    - `tests/service-requests.test.js:53`: submission timestamp
    - `tests/service-requests.test.js:48`: message; the email is built from the stored record
- **Note:** The stored message is proven indirectly, because `server/service-requests.js` reads it back from the database before sending.
- **Recommendation:** None required. A direct check of the stored message would be clearer.

#### REQ-13 (P1): WHEN 48 hours have elapsed after submission, the application shall delete the stored request details.

- **Coverage:** PARTIAL ⚠️
- **Source:** `_bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md:50`
- **Priority basis:** inferred from the test design
- **Tests:**
  - `tests/service-requests.test.js:117` "deletes request details once 48 hours have elapsed" (API)
    - `tests/service-requests.test.js:120`: the record still exists 1 ms before 48 hours
    - `tests/service-requests.test.js:122`: it is gone at 48 hours
- **Gaps:**
  - The test calls the cleanup function itself. No automated test shows that the app runs it at startup or on its 60-second timer.
- **Recommendation:** Integration: start `server/index.js` with an expired and a fresh record and check that only the expired one goes; repeat with a record that expires while the app runs.

#### INV-1 (P1): The returns and warranty request flow shall be available without shopper authentication.

- **Coverage:** PARTIAL ⚠️
- **Source:** `_bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md:33`
- **Priority basis:** inferred from the test design
- **Tests:**
  - `tests/service-requests.test.js:44` "stores a guest request with its timestamp and sends one email" (API)
    - `tests/service-requests.test.js:45`: a submission without signing in is accepted
- **Gaps:**
  - No test shows that a guest can open and use the form.
- **Recommendation:** Covered by running the E2E journeys of REQ-03 and REQ-04 as a guest.

#### INV-2 (P1): IF email delivery fails, THEN the storefront shall not indicate that the request was delivered.

- **Coverage:** PARTIAL ⚠️
- **Source:** `_bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md:34`
- **Priority basis:** inferred from the test design
- **Tests:**
  - `tests/service-requests.test.js:84` "reports a failed delivery and delivers the retry without a second record" (API)
    - `tests/service-requests.test.js:88`: a failed delivery is answered with 502
    - `tests/service-requests.test.js:90`: the response does not claim delivery
  - `tests/service-requests.test.js:142` "fails delivery when the mail settings are missing" (Unit)
    - `tests/service-requests.test.js:143`: missing mail settings count as a failed delivery
- **Gaps:**
  - No test shows that the page avoids a success message.
- **Recommendation:** Covered by the E2E test of REQ-07.

## Tests Without a Mapped Requirement

Found and read, but the epic states nothing that they prove:

- `tests/service-requests.test.js:79` and `tests/service-requests.test.js:110`: longest message, and changed details under a used request ID.
- `tests/shop.test.js`: 6 regression tests for the existing shop.

No test claims a requirement that its checks fail to support.

## Gap Analysis

- **Critical (P0):** 0
- **High (P1 with no test):** 5: REQ-03, REQ-04, REQ-06, REQ-08, REQ-09
- **Medium (P2 with no test):** 0
- **Low (P3 with no test):** 1: REQ-11
- **Partly covered:** 7: REQ-01, REQ-02, REQ-05, REQ-07, REQ-13, INV-1, INV-2

**Heuristics:** the one new endpoint, `POST /api/service-requests`, has direct tests, including its validation and failure paths. The flow needs no sign-in, so there are no denied-access cases. Missing are 4 page journeys (footer to form; order confirmation to form; guest submission to confirmation; failed delivery, then retry) and 3 page states (empty required fields; confirmation; delivery error).

### Coverage by Test Level

| Level | Mapped tests | Items with some coverage |
| --- | --- | --- |
| E2E | 0 | 0 |
| API | 6 | 9 |
| Component | 0 | 0 |
| Unit | 2 | 3 |
| Live | 0 | 0 |

## Supporting Evidence

These results do not change the gate, which uses coverage only.

- **Test run:** 16 of 16 passed on 2026-12-30, 10 of them for this feature. Local run of `npm test` on Node 22.12.0.
- **NFR audit:** FAIL. A dropped mail connection followed by a retry can deliver two emails, which breaches REQ-05. Source: `_bmad-output/test-artifacts/nfr/nfr-assessment-epic-returns-and-warranty-service.md`.
- **Test review:** 79/100, changes requested. The test at `tests/service-requests.test.js:98` relies on a 50 ms timer, so its proof for simultaneous submissions is weak.
- **Duplicate coverage:** none that needs removing.
- **Not available:** code coverage, burn-in results, CI runs.

## Next Actions

1. **Dev:** set up Playwright with `/bmad-tea-framework`.
2. **Dev:** fix R-005, then add the 5 guest journeys and the R-005 regression test with `/bmad-tea-automate` in expand mode.
3. **Dev:** add the 2 cleanup tests for REQ-13.
4. **Product owner:** amend REQ-05 or record a waiver for rare duplicate emails.
5. **Dev:** run and record the Gmail check (R-006), and replace the timer in the test at line 98.
6. Commit the feature, then run `/bmad-tea-trace` again.

## Gate Decision Summary

- **P0 coverage:** no P0 items, so the 100% requirement is met by default
- **P1 coverage:** 15% (target 90%, minimum 80%): not met
- **Overall coverage:** 13% (minimum 80%): not met
- **Waivers:** no waiver register exists
- **Decision:** FAIL. Release is blocked until coverage improves.

## Related Artifacts

- Epic: `_bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md`
- Story: `_bmad-output/epic-returns-and-warranty-service/tickets/story-shoppers-submit-a-returns-or-warranty-request.md`
- Test design: `_bmad-output/test-artifacts/test-design/test-design-epic-returns-and-warranty-service.md`
- NFR audit: `_bmad-output/test-artifacts/nfr/nfr-assessment-epic-returns-and-warranty-service.md`
- Machine-readable: `e2e-trace-summary-epic-returns-and-warranty-service.json`, `gate-decision-epic-returns-and-warranty-service.json`

**Workflow:** `bmad-tea-trace`
