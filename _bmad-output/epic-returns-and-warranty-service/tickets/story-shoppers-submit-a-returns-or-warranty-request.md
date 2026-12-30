---
id: 1
type: story
title: "Shoppers submit a returns or warranty request"
parent: epic-returns-and-warranty-service
covers: [REQ-01, REQ-02, REQ-03, REQ-04, REQ-05, REQ-06, REQ-07, REQ-08, REQ-09, REQ-10, REQ-11]
okrs: [OKR-1]
invariants: [INV-1, INV-2]
context: []
after: []
refined: false
hitl: true
risk: medium
---

# Shoppers submit a returns or warranty request

## Description

A guest shopper can submit a returns or warranty request from the shared footer or order-confirmation page. The service team receives it by email, and a team member manually sends the first response within two business days.

## Requirements

- **REQ-01 — Required inputs:** WHEN a guest submits the form without a name, email address, or request message, the storefront shall reject the submission.
- **REQ-02 — Optional order number:** WHEN a guest submits a valid request without an order number, the storefront shall accept the submission.
- **REQ-03 — Footer entry point:** WHEN a guest follows the service link in the shared footer, the storefront shall open the request form.
- **REQ-04 — Confirmation entry point:** WHEN a guest follows the service link on the order-confirmation page, the storefront shall open the request form.
- **REQ-05 — Email delivery:** WHEN a guest submits valid details and delivery succeeds, the configured service destination shall receive exactly one request email.
- **REQ-06 — Successful delivery confirmation:** WHEN the service destination accepts a request, the storefront shall show confirmation text stating the expected first human response is within two business days.
- **REQ-07 — Delivery failure message:** IF the service destination rejects a request, THEN the storefront shall show a delivery error and no success confirmation.
- **REQ-08 — Retry details:** IF the service destination rejects a request, THEN the storefront shall retain the entered values for retry.
- **REQ-09 — No attachments:** The request form shall provide no attachment input.
- **REQ-10 — No receipt email:** WHEN a request is delivered, the shopper's email inbox shall receive no separate receipt email.
- **REQ-11 (OKR-1) — Response-time measurement:** WHEN the service team reviews the inbox, the team shall calculate the share answered within two business days from the receipt and first-reply timestamps.

## Invariants & Boundaries

- Binding invariants: `INV-1` (Guest access), `INV-2` (Delivery honesty)
- Must not change: Existing guest checkout and order-confirmation behavior outside the new service-request entry point.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| REQ-01, INV-1 | Open the form as a guest | Name, email, and request message are required without sign-in | Live UI check |
| REQ-02 | Submit a valid request with no order number | Request can be submitted without an order number | Live UI/API check |
| REQ-03 | Activate the footer entry point | Request form opens | Live UI check |
| REQ-04 | Activate the order-confirmation entry point | Request form opens | Live UI check |
| REQ-05 | Submit valid details with delivery available | One request email reaches the configured service inbox | Check inbox |
| REQ-06, REQ-10 | Successful delivery | On-screen confirmation states the two-business-day expectation; no customer receipt email is sent | Live UI and inbox check |
| REQ-07, REQ-08, INV-2 | Simulate delivery failure after entering valid details | Error appears, no success is shown, and entered values remain available for retry | Failure-path UI check |
| REQ-09 | Open the request form | No attachment control is available | Live UI check |
| REQ-11, OKR-1 | Review request receipt and first-reply timestamps | The service team can calculate the share answered within two business days | Manual inbox review |

Verify: From each entry point, submit a guest request to a configured test inbox, check the success state, then simulate delivery failure and confirm the error and retained form values.

## References

- parent — _bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md, section Requirements

## Notes

- Unknown: Which service inbox/provider will receive requests, and what retention/deletion policy applies to submitted data?
- Decision: 2026-12-30 — For this local demo, reuse existing storefront visual patterns without a separate UX artifact.
