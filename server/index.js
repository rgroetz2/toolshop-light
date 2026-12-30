import { createApp } from './app.js';
import { createDatabase } from './database.js';
import { deleteExpiredServiceRequests } from './service-requests.js';

const db = createDatabase(process.env.DB_FILE ?? 'data/toolshop.sqlite');
const app = createApp(db);
deleteExpiredServiceRequests(db);
const expiryTimer = setInterval(() => deleteExpiredServiceRequests(db), 60_000);
const port = Number(process.env.PORT ?? 3000);
const server = app.listen(port, '127.0.0.1', () => {
  console.log(`Toolshop läuft auf http://127.0.0.1:${port}`);
});

function shutdown() {
  clearInterval(expiryTimer);
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
