const RETENTION_MS = 1000 * 60 * 60 * 48;

export function deleteExpiredServiceRequests(db, now = Date.now()) {
  return db.prepare('DELETE FROM service_requests WHERE submitted_at <= ?')
    .run(new Date(now - RETENTION_MS).toISOString()).changes;
}

function sameDetails(stored, request) {
  return stored.name === request.name
    && stored.email === request.email
    && stored.order_number === request.orderNumber
    && stored.message === request.message;
}

/**
 * Stores and delivers service requests. The client keeps the same id when it
 * retries, so a retry never stores a second record or repeats a delivered email.
 */
export function createServiceRequests({ db, sendEmail, now = Date.now }) {
  const deliveries = new Map();

  async function deliver(id) {
    const stored = db.prepare('SELECT * FROM service_requests WHERE id = ?').get(id);
    if (stored.delivered_at) return;
    await sendEmail({
      id,
      name: stored.name,
      email: stored.email,
      orderNumber: stored.order_number,
      message: stored.message,
      submittedAt: stored.submitted_at,
    });
    db.prepare('UPDATE service_requests SET delivered_at = ? WHERE id = ?')
      .run(new Date(now()).toISOString(), id);
  }

  return {
    /** Returns false when the id already belongs to a request with other details. */
    store(request) {
      deleteExpiredServiceRequests(db, now());
      db.prepare(`
        INSERT INTO service_requests (id, name, email, order_number, message, submitted_at)
        VALUES (@id, @name, @email, @orderNumber, @message, @submittedAt)
        ON CONFLICT (id) DO NOTHING
      `).run({ ...request, submittedAt: new Date(now()).toISOString() });
      return sameDetails(
        db.prepare('SELECT * FROM service_requests WHERE id = ?').get(request.id),
        request,
      );
    },

    /** Simultaneous submissions of one request share a single delivery. */
    deliver(id) {
      if (!deliveries.has(id)) {
        deliveries.set(id, deliver(id).finally(() => deliveries.delete(id)));
      }
      return deliveries.get(id);
    },
  };
}
