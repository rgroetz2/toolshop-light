---
workflowType: 'testarch-test-review'
runScope: 'story'
runKey: 'story-epic-returns-and-warranty-service--s1'
storyId: '1'
storyKey: 'epic-returns-and-warranty-service--s1'
ticketRef: '1 @ _bmad-output/epic-returns-and-warranty-service'
storyFile: '_bmad-output/epic-returns-and-warranty-service/tickets/story-shoppers-submit-a-returns-or-warranty-request.md'
workflowStatus: 'completed'
stepsCompleted: ['step-01-load-context', 'step-02-discover-tests', 'step-03f-aggregate-scores', 'step-04-generate-report']
lastStep: 'step-04-generate-report'
lastSaved: '2026-12-30'
inputDocuments:
  - _bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md
  - _bmad-output/epic-returns-and-warranty-service/tickets/story-shoppers-submit-a-returns-or-warranty-request.md
  - _bmad-output/test-artifacts/test-design/test-design-epic-returns-and-warranty-service.md
  - test-quality.md, timing-debugging.md, data-factories.md (opening sections), test-levels-framework.md
---

# Test Quality Review: tests/ (full suite)

**Quality Score**: 79/100 (C - Acceptable)
**Raw Deduction Score**: 94/100
**Score Cap**: 79/100
**Score Override Rule**: Highest severity HIGH caps effective score at 79: min(raw deduction score 94, 79) = 79.
**Review Date**: 2026-12-30
**Review Mode**: full-file
**Reviewer**: Murat (TEA agent), who also wrote `tests/service-requests.test.js` earlier in this session

---

Note: This review audits existing tests; it does not generate tests.
Coverage mapping and coverage gates are out of scope here. Use `trace` for coverage decisions.

## Executive Summary

**Overall Assessment**: Acceptable

**Recommendation**: Request Changes
**Verdict Rule**: Critical = 0 and High > 0 => Request Changes (1 High).

**Context Basis**: pr_diff

**Context Waivers Applied**: 0

**Execution Mode**: sequential

### Key Strengths

✅ Every test gets its own in-memory database, so no test depends on another.
✅ The 48-hour deletion test uses fixed times and checks both sides of the boundary.
✅ The failure test proves that a retry sends one email and keeps one record.

### Advisory Observations

ℹ️ `tests/service-requests.test.js:62`: eight invalid inputs run in one loop. When one fails, the output does not name the input. One subtest per input would.
ℹ️ `tests/service-requests.test.js:17`: `clock` never changes, although it looks adjustable. A constant would be clearer.
ℹ️ `tests/service-requests.test.js:89`: the test checks only that some error text exists. Checking the message would also catch a wrong one.

### Summary

The suite is sound, with one test that needs a change before merging: it relies on a timer and can pass even when the protection it covers is broken. The other findings concern readability in the older shop tests. The author of the newer test file also performed this review, so an independent reader should confirm the result.

---

## Quality Criteria Assessment

| Criterion                            | Status          | Violations | Basis                                             | Notes                                      |
| ------------------------------------ | --------------- | ---------- | ------------------------------------------------- | ------------------------------------------ |
| Disabled or Focused Tests            | ✅ PASS         | 0          | Absolute                                          | None                                       |
| Hard Waits (sleep, waitForTimeout)   | ❌ FAIL         | 1          | Absolute                                          | One 50 ms timer orders steps               |
| Determinism (assertions always run)  | ✅ PASS         | 0          | Absolute + Applicability: time-bounded values     | Fixed clock for the expiry test            |
| Isolation (cleanup, no shared state) | ✅ PASS         | 0          | Absolute                                          | Fresh database per test                    |
| Fixture Patterns                     | ⚠️ WARN         | 1          | Applicability: the file constructs domain payloads | Same finding as Data Factories             |
| Data Factories                       | ⚠️ WARN         | 1          | Applicability: the file constructs domain payloads | Registration data repeated inline          |
| Explicit Assertions                  | ✅ PASS         | 0          | Absolute                                          | Values are checked, not only types         |
| Test Length (≤1000 lines)            | ✅ PASS         | 0          | Absolute                                          | 145 and 115 lines                          |
| Test Duration (≤1.5 min)             | ➖ Not measured | -          | Not measured                                      | A static read cannot time a run            |
| Flakiness Patterns                   | ❌ FAIL         | 1          | Absolute + Applicability                          | Same finding as Hard Waits                 |

**Total Violations**: 0 Critical, 1 High, 2 Medium, 2 Low

**Convention Baseline**: unavailable: both test files in the repository are in the review set

---

## Quality Score Breakdown

```text
Starting Score:          100
Critical Violations:     -0 × 10 = -0
High Violations:         -1 × 5 = -5
Medium Violations:       -2 × 2 = -4
Low Violations:          -2 × 1 = -2

Bonus Points:
  Comprehensive Fixtures: +0
  Data Factories:        +0
  Network-First:         +0
  Perfect Isolation:     +5
  All Test IDs:          +0
                         --------
Total Bonus:             +5

Raw Deduction Score:     94/100
Score Cap:               79/100 (HIGH)
Effective Score:         79/100
Grade:                   C
```

---

## Critical Issues (Must Fix)

No critical issues detected. ✅

---

## Recommendations (Should Fix)

### 1. The simultaneous-submission test depends on a timer

**Severity**: P1 (High)
**Location**: `tests/service-requests.test.js:104`
**Row**: H1

**Issue**: `setTimeout(release, 50)` assumes that both requests reach the server within 50 ms. If the second one arrives later, the first is already delivered, and the test passes without testing simultaneous submissions. This was confirmed on a temporary copy with the duplicate protection removed: the test failed as it should with 50 ms, but passed in 5 of 5 runs with 0 ms.

**Fix**: Call the service twice directly, so both calls start before either can finish. Keep the check at line 106 (repeating a delivered request) as its own test. On the same copy, this version failed 5 of 5 runs without the protection and passed 5 of 5 with it:

```js
const requests = createServiceRequests({ db, sendEmail: async (email) => { sent.push(email); } });
requests.store({ id: 'request-1', name: 'Guest', email: 'guest@example.com', orderNumber: '', message: 'Defekt.' });
await Promise.all([requests.deliver('request-1'), requests.deliver('request-1')]);
assert.equal(sent.length, 1);
```

### 2. Registration data is repeated inline

**Severity**: P2 (Medium)
**Location**: `tests/shop.test.js:30`
**Row**: M2

**Issue**: The same name, email, and password object is written out four times (lines 30, 47, 55, and 101). A new required field would mean four edits, and the value that matters in each test is hard to see.

**Fix**: Add one helper, like `details()` in the other test file:

```js
const account = (overrides = {}) => ({
  name: 'Test User', email: 'test@example.com', password: 'secure-pass-123', ...overrides,
});
```

### 3. The registration test covers four subjects

**Severity**: P2 (Medium)
**Location**: `tests/shop.test.js:27`
**Row**: M3

**Issue**: One test checks password hashing, the signed-in session, the kept cart, and duplicate emails. A failure in an early check hides the later ones, and the test name does not mention the session or cart.

**Fix**: Split it into four tests, each registering through the `account()` helper.

### 4. The order test uses unexplained numbers

**Severity**: P3 (Low)
**Location**: `tests/shop.test.js:75`
**Row**: L6

**Issue**: `2830` and the `23` on line 79 depend on the seeded price of 1415 cents and stock of 25, which the test does not mention.

**Fix**: Add a comment: `// 2 × 1415 cents; stock 25 - 2`.

### 5. The overselling test uses an unexplained quantity

**Severity**: P3 (Low)
**Location**: `tests/shop.test.js:89`
**Row**: L6

**Issue**: `26` is one more than the seeded stock of 25, but the test does not say so. If the seed changes, the failure is hard to understand.

**Fix**: Read the stock from the database and order one more than that.

---

## Decision

**Recommendation**: Request Changes

---

## Reviewed Files

- tests/service-requests.test.js
- tests/shop.test.js

## Review Context

- _bmad-output/epic-returns-and-warranty-service/epic-returns-and-warranty-service.md
- _bmad-output/epic-returns-and-warranty-service/tickets/story-shoppers-submit-a-returns-or-warranty-request.md
- _bmad-output/test-artifacts/test-design/test-design-epic-returns-and-warranty-service.md
- server/service-requests.js
- server/mailer.js
- server/app.js
