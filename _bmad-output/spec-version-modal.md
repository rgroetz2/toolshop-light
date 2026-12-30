---
title: "Show hardcoded version in modal"
source: "User request in chat, 2026-12-30"
references:
  - ../package.json
  - ../client/src/App.vue
  - ../client/src/style.css
---

## Intent & Invariants

The shared app footer shall provide a Version link on every route. Activating it shall open an informational modal that displays the hardcoded string `1.0.0`.

- INV-1: The displayed version remains the literal `1.0.0`; the UI does not derive it from `package.json`.
- INV-2: Opening and closing the modal does not navigate away or alter the current route or page state.

Out of scope: changing package metadata, adding an About page, or changing API/backend behavior.

Must not change: existing routes, cart/account behavior, or the shared footer's current content beyond adding the requested link.

## Requirements

- REQ-01: WHEN a user views any route, THEN the shared footer shall show a link labeled `Version`.
- REQ-02: WHEN a user activates the Version link, THEN the application shall open a modal that displays the literal version `1.0.0`.
- REQ-03: WHILE the modal is open, THEN it shall provide a clearly labeled close control and close when the user presses Escape.
- REQ-04: WHEN the user closes the modal, THEN the application shall retain the current route and page state.

## Verification

- Run `npm run build` to verify the Vue application compiles.
- Run `npm test` to preserve the existing API test suite; `tests/shop.test.js` does not cover frontend interactions.
- Run `npm run dev`, then use the browser to verify the footer link on the catalog page and another route, open the modal, confirm it displays `1.0.0`, close it with the control and Escape, and confirm the route and page state remain unchanged.
