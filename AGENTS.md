<!-- Verified 2026-12-30 against c33d1f85c18990b51fcb90c393837188ae7770ed. -->

# toolshop-light

Toolshop Light is a Vue 3 storefront backed by an Express API and SQLite. The server owns session, price, stock, and order state; preserve these invariants across client and API changes.

## Policy

- Use a unique `SESSION_SECRET` outside local development; the server's fallback is only for local use.
- Do not represent checkout as payment processing; it records orders without charging or collecting card details.

## Where things are

- Frontend routes begin in `client/src/main.js`; screens are in `client/src/views/`.
- API, session, cart, and checkout behavior lives in `server/app.js`; schema and seed data live in `server/database.js`.
- API regression tests live in `tests/shop.test.js`.

## Running and verifying

- Use Node.js >=22.12, as declared in `package.json`.
- For API or checkout changes, run `npm test`; for client or Vite changes, run `npm run build`.

## Conventions that differ from defaults

- Keep money in integer cents (`price_cents`, `total_cents`, `priceCents`, `totalCents`); do not introduce floating-point currency.
- Treat database prices and stock as authoritative; never use client-supplied prices when recording an order.
- Preserve atomic order writes and stock decrements in the database transaction in `server/app.js`.

## Known pitfalls

- `npm test` exercises the server API only; it is not a frontend test suite.
