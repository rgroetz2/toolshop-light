---
runScope: 'epic'
runKey: 'epic-returns-and-warranty-service'
workflowStatus: 'completed'
stepsCompleted: ['step-01-load-context', 'step-02-define-thresholds', 'step-03-gather-evidence', 'step-04e-aggregate-nfr', 'step-05-generate-report']
lastStep: 'step-05-generate-report'
lastSaved: '2026-12-30'
workflowType: 'testarch-nfr-assess'
inputDocuments:
  - _bmad-output/test-artifacts/test-design/test-design-epic-returns-and-warranty-service.md
  - _bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md
  - _bmad-output/epic-returns-and-warranty-service/tickets/story-shoppers-submit-a-returns-or-warranty-request.md
---

# NFR Evidence Audit - Returns and Warranty Service

**Date:** 2026-12-30
**Story:** 1
**Overall Status:** FAIL ❌

---

Note: This audit covers only the five non-functional requirements declared in the test plan. The evidence was collected on 2026-12-30 from the uncommitted working tree, with a local test mail server. Real Gmail delivery has not been tested.

## Executive Summary

**Assessment:** 1 PASS, 3 CONCERNS, 1 FAIL

**Blockers:** 1. "Exactly one email per request" can be breached in a rare case.

**High Priority Issues:** 1 (the same item)

**Recommendation:** Do not treat this gate as passed until the product owner amends REQ-05 or records a waiver. For a local demo, accepting a rare duplicate is reasonable.

**Overall risk:** HIGH, because one requirement failed.

---

## Performance Assessment

**Domain status:** N/A ➖

The supplied requirements declare no performance requirement, so this audit makes no performance judgment.

---

## Security Assessment

**Domain status:** CONCERNS ⚠️

### Delete stored details 48 hours after submission (REQ-13)

- **Status:** CONCERNS ⚠️
- **Threshold:** 48 hours after submission
- **Threshold Source:** `_bmad-output/test-artifacts/test-design/test-design-epic-returns-and-warranty-service.md`
- **Evidence:** `_bmad-output/test-artifacts/nfr/evidence/api-tests.txt`
  - **Supports:** The test "deletes request details once 48 hours have elapsed" passed
- **Evidence:** `_bmad-output/test-artifacts/nfr/evidence/retention-cleanup.txt`
  - **Supports:** A record that was already expired stayed in the database until the app started
- **Evidence:** `_bmad-output/test-artifacts/nfr/evidence/retention-cleanup.txt`
  - **Supports:** After the start, the expired record was deleted; a record that expired later was deleted while the app ran; the fresh record stayed
- **Findings:** Works while the app runs, within about a minute of the deadline. While the app is stopped, nothing is deleted until the next start.
- **Recommendation:** Accept the delay in writing for the local demo, or run the cleanup outside the app as well.

### Retention in the Gmail inbox

- **Status:** CONCERNS ⚠️
- **Threshold:** UNKNOWN
- **Threshold Source:** `_bmad-output/test-artifacts/test-design/test-design-epic-returns-and-warranty-service.md`
- **Evidence:** none
- **Findings:** No limit has been decided, so compliance cannot be judged.
- **Recommendation:** Decide how long requests may stay in the inbox.

### Request limit

- **Status:** CONCERNS ⚠️
- **Threshold:** UNKNOWN
- **Threshold Source:** `_bmad-output/test-artifacts/test-design/test-design-epic-returns-and-warranty-service.md`
- **Evidence:** none
- **Findings:** No limit has been decided, so compliance cannot be judged.
- **Recommendation:** Decide a limit before the app is reachable from outside this computer.

---

## Reliability Assessment

**Domain status:** FAIL ❌

### A delivery failure never shows success (INV-2) and keeps the entered values (REQ-08)

- **Status:** PASS ✅
- **Threshold:** Never shows success; entered values kept
- **Threshold Source:** `_bmad-output/test-artifacts/test-design/test-design-epic-returns-and-warranty-service.md`
- **Evidence:** `_bmad-output/test-artifacts/nfr/evidence/api-tests.txt`
  - **Supports:** The test "reports a failed delivery and delivers the retry without a second record" passed
- **Evidence:** `_bmad-output/test-artifacts/nfr/evidence/browser-flow.txt`
  - **Supports:** When the mail server rejected the message, the form showed an error, showed no confirmation, and kept the entered name and message
- **Findings:** Confirmed through the API and in a real browser.

### Exactly one email per request (REQ-05)

- **Status:** FAIL ❌
- **Threshold:** Exactly one email
- **Threshold Source:** `_bmad-output/test-artifacts/test-design/test-design-epic-returns-and-warranty-service.md`
- **Evidence:** `_bmad-output/test-artifacts/nfr/evidence/api-tests.txt`
  - **Supports:** The test "sends one email when a delivered request is repeated or submitted twice at once" passed
- **Evidence:** `_bmad-output/test-artifacts/nfr/evidence/dropped-connection.txt`
  - **Supports:** After a dropped connection and one unchanged retry, the mail server had accepted 2 emails with the same Message-ID
- **Findings:** The limit holds in normal use. It is breached when the mail server accepts a message but the connection drops before its reply: the app reports a failure, and the retry sends a second email. The test plan rates this case as unlikely (R-007, score 2). SMTP has no way to confirm the first message, so code alone cannot rule it out.
- **Recommendation:** Accept a rare duplicate: amend REQ-05 or record a waiver, and tell the service team that two emails with the same Message-ID are one request.

---

## Maintainability Assessment

**Domain status:** N/A ➖

The supplied requirements declare no maintainability requirement, so this audit makes no maintainability judgment.

---

## Recorded-Only NFR Criteria

These criteria were preserved without automated assessment.

| ID | Category | Label | Declared Threshold | Threshold Source | Assessment Mode |
| --- | --- | --- | --- | --- | --- |
| qos-qoe-response-compliance-target | QoS/QoE | Response-compliance target | UNKNOWN | `_bmad-output/test-artifacts/test-design/test-design-epic-returns-and-warranty-service.md` | RECORDED ONLY |

---

## Recommended Actions

### Immediate (Before Release)

1. **Decide on rare duplicate emails** - HIGH - Product owner
   - Amend REQ-05 or record a waiver. Validation: the decision is written in the story.

### Short-term

1. **Decide the Gmail inbox retention** - MEDIUM - Product owner
2. **Accept or close the cleanup delay while the app is stopped** - MEDIUM - Product owner

### Before any public exposure

1. **Choose and build a request limit** - MEDIUM - Dev

---

## Evidence Gaps

- **security-retention-in-the-gmail-inbox:** Retention in the Gmail inbox: declared threshold is UNKNOWN
- **security-request-limit:** Request limit: declared threshold is UNKNOWN

---

## Findings Summary

The 29-point ADR checklist was not scored, because the supplied requirements do not declare its criteria.

| Domain | PASS | CONCERNS | FAIL | Status |
| --- | --- | --- | --- | --- |
| Security | 0 | 3 | 0 | CONCERNS ⚠️ |
| Performance | 0 | 0 | 0 | N/A ➖ |
| Reliability | 1 | 0 | 1 | FAIL ❌ |
| Maintainability | 0 | 0 | 0 | N/A ➖ |
| **Total** | **1** | **3** | **1** | **FAIL ❌** |

---

## Gate YAML Snippet

```yaml
nfr_assessment:
  date: '2026-12-30'
  story_id: '1'
  feature_name: 'Returns and Warranty Service'
  adr_checklist_score: 'N/A'
  audited_domains:
    security: 'CONCERNS'
    performance: 'N/A'
    reliability: 'FAIL'
    maintainability: 'N/A'
  overall_status: 'FAIL'
  critical_issues: 0
  high_priority_issues: 1
  medium_priority_issues: 3
  concerns: 3
  blockers: true
  evidence_gaps: 2
  recommendations:
    - 'Amend REQ-05 or record a waiver for rare duplicate emails'
    - 'Decide the Gmail inbox retention'
    - 'Choose a request limit before public exposure'
```

---

## Related Artifacts

- **Story File:** `_bmad-output/epic-returns-and-warranty-service/tickets/story-shoppers-submit-a-returns-or-warranty-request.md`
- **Test Design:** `_bmad-output/test-artifacts/test-design/test-design-epic-returns-and-warranty-service.md`
- **Tech Spec, PRD:** none
- **Evidence:** `_bmad-output/test-artifacts/nfr/evidence/`

---

## Sign-Off

**Gate Status:** FAIL ❌

**Next Actions:** Resolve or waive the failed requirement, then run `/bmad-tea-nfr` again.

**Generated:** 2026-12-30
