# Toolshop Light

A small, self-contained JavaScript webshop: Vue 3 frontend, Express backend, and a local SQLite database. It is intended for local development and does not require Docker or external services.

## Requirements

- Node.js 22.12 or newer
- npm

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). Vite serves the Vue app and proxies API requests to Express on port 3000. A SQLite database with sample products is created automatically in `data/toolshop.sqlite`.

To run the tests and create a production build:

```bash
npm test
npm run build
```

The production server serves the built frontend and API on port 3000:

```bash
npm start
```

Set `SESSION_SECRET` to a unique random value before using the app beyond local development. This demo stores passwords as hashes and never collects payment-card details. Checkout records an order without charging the customer. Email confirmation, password reset, and account order history are not included.
