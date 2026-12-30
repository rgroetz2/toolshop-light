---
type: epic
title: Returns and Warranty Service
parent: ""
covers: []
okrs: ["OKR-1"]
invariants: ["INV-1", "INV-2"]
sources: []
companions: []
after: []
refined: true
risk: medium
---

# Returns and Warranty Service

## Description

Give shoppers a direct way to contact the service team about returns and warranty requests. The local demo sends requests by email and communicates the expected first-response time.

## Outcome

Shoppers can submit a returns or warranty request without an account and know to expect a first human response within two business days; success is measured by response-time compliance.

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 | Share of requests receiving a first human response within two business days | Not measured for the local demo | Target share TBD | TBD | TBD | Compare request-received and first-response timestamps in the service inbox | S1 |

## Invariants

- **INV-1 — Guest access:** The returns and warranty request flow shall be available without shopper authentication.
- **INV-2 — Delivery honesty:** IF email delivery fails, THEN the storefront shall not indicate that the request was delivered.

## Requirements

- **REQ-01 — Required contact details:** WHEN a shopper opens the request form, the form shall require a name, an email address, and a request message.
- **REQ-02 — Optional order number:** WHEN a shopper submits a request, the form shall allow the order number to be empty.
- **REQ-03 — Footer entry point:** The storefront shall provide an entry point to the request form in the shared footer.
- **REQ-04 — Confirmation entry point:** The storefront shall provide an entry point to the request form on the order-confirmation page.
- **REQ-05 — Email delivery:** WHEN a shopper submits valid request details, the system shall deliver one request email to the configured service-team destination.
- **REQ-06 — Successful delivery confirmation:** WHEN email delivery succeeds, the storefront shall display an on-screen confirmation that states the expected first human response is within two business days.
- **REQ-07 — Delivery failure message:** IF email delivery fails, THEN the storefront shall display an error instead of a success confirmation.
- **REQ-08 — Retry details:** IF email delivery fails, THEN the storefront shall retain the entered form values for retry.
- **REQ-09 — No attachments:** The request form shall not support file attachments.
- **REQ-10 — No receipt email:** The system shall not send the shopper a receipt email for a submitted request.
- **REQ-11 (OKR-1) — Response-time measurement:** WHEN the service team reviews requests, the team shall be able to calculate the share receiving a first human response within two business days from request-received and first-response timestamps.
- **REQ-12 — Request storage:** WHEN a valid request is submitted, the application shall store its details with the submission timestamp.
- **REQ-13 — Automatic deletion:** WHEN 48 hours have elapsed after submission, the application shall delete the stored request details.

## Story Coverage Matrix

| Story | Chunky Vertical Slice | Requirements Covered | Binding Invariants | OKRs Moved |
| --- | --- | --- | --- | --- |
| **S1** | Shoppers submit a returns or warranty request and the service team replies | REQ-01–REQ-13 | INV-1, INV-2 | OKR-1 |

## Done when

- A guest can submit the required details, with or without an order number, from both entry points.
- A delivered request reaches the configured service inbox; delivery failures show an error, preserve the form values, and never appear successful.
- The application stores each submitted request with its submission timestamp and deletes its details after 48 hours.
- The form has no attachment control, and the shopper receives no receipt email.
- The success confirmation states the two-business-day response expectation, and the service team can calculate the compliance measure from inbox timestamps.

## Boundaries

- Non-goal: deciding return or warranty eligibility, processing refunds, or handling claims beyond sending the request to the service team.
- Non-goal: file attachments and customer receipt emails.

## Notes

- Decision: 2026-12-30 — Gmail is the delivery provider; the recipient address is supplied through local configuration and is not committed.
- Decision: 2026-12-30 — Store request data in the app and automatically delete it 48 hours after submission.
- Decision: 2026-12-30 — The service team sends first replies manually; the response-compliance target and baseline remain open for the local demo.
- Parked: For this local demo, measure response-time compliance but defer the numeric target share and baseline.
