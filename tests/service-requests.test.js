import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { afterEach, beforeEach, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../server/app.js';
import { createDatabase } from '../server/database.js';
import { buildServiceEmail, createServiceMailer } from '../server/mailer.js';
import { deleteExpiredServiceRequests } from '../server/service-requests.js';

const SUBMITTED = Date.parse('2026-12-30T10:00:00.000Z');

describe('service requests', () => {
  let db;
  let app;
  let sent;
  let sendEmail;
  let clock;

  beforeEach(() => {
    db = createDatabase();
    sent = [];
    clock = SUBMITTED;
    sendEmail = async (email) => { sent.push(email); };
    app = createApp(db, {
      sessionSecret: 'test-secret',
      sendServiceEmail: (email) => sendEmail(email),
      now: () => clock,
    });
  });

  afterEach(() => db.close());

  const details = (overrides = {}) => ({
    requestId: randomUUID(),
    name: 'Guest Customer',
    email: 'guest@example.com',
    orderNumber: '#12',
    message: 'Der Hammer ist defekt.',
    ...overrides,
  });
  const submit = (body) => request(app).post('/api/service-requests').send(body);
  const rows = () => db.prepare('SELECT * FROM service_requests').all();

  it('stores a guest request with its timestamp and sends one email', async () => {
    await submit(details()).expect(201, { delivered: true });

    assert.equal(sent.length, 1);
    assert.equal(sent[0].message, 'Der Hammer ist defekt.');
    assert.equal(rows().length, 1);
    assert.equal(rows()[0].name, 'Guest Customer');
    assert.equal(rows()[0].email, 'guest@example.com');
    assert.equal(rows()[0].order_number, '#12');
    assert.equal(rows()[0].submitted_at, '2026-12-30T10:00:00.000Z');
  });

  it('accepts a request without an order number', async () => {
    await submit(details({ orderNumber: undefined })).expect(201);
    await submit(details({ orderNumber: '' })).expect(201);
    assert.equal(sent.length, 2);
  });

  it('rejects missing or invalid details without storing or sending them', async () => {
    for (const invalid of [
      { name: '' },
      { email: '' },
      { email: 'wrong' },
      { message: '   ' },
      { message: ['text'] },
      { message: 'x'.repeat(4001) },
      { requestId: undefined },
      { requestId: 'not-a-uuid' },
    ]) {
      await submit(details(invalid)).expect(400);
    }
    assert.equal(rows().length, 0);
    assert.equal(sent.length, 0);
  });

  it('accepts the longest message even when it needs the most bytes', async () => {
    await submit(details({ message: '€'.repeat(4000) })).expect(201);
    assert.equal(sent[0].message.length, 4000);
  });

  it('reports a failed delivery and delivers the retry without a second record', async () => {
    const body = details();
    const working = sendEmail;
    sendEmail = async () => { throw new Error('rejected'); };
    const failure = await submit(body).expect(502);
    assert.ok(failure.body.error);
    assert.equal(failure.body.delivered, undefined);

    sendEmail = working;
    await submit(body).expect(201);
    assert.equal(sent.length, 1);
    assert.equal(rows().length, 1);
  });

  it('sends one email when a delivered request is repeated or submitted twice at once', async () => {
    const body = details();
    let release;
    const gate = new Promise((resolve) => { release = resolve; });
    sendEmail = async (email) => { sent.push(email); await gate; };
    const both = Promise.all([submit(body).expect(201), submit(body).expect(201)]);
    setTimeout(release, 50);
    await both;
    await submit(body).expect(201);
    assert.equal(sent.length, 1);
  });

  it('does not confirm changed details under an already used id', async () => {
    const body = details();
    await submit(body).expect(201);
    await submit({ ...body, message: 'Etwas anderes.' }).expect(409);
    assert.equal(sent.length, 1);
  });

  it('deletes request details once 48 hours have elapsed', async () => {
    await submit(details()).expect(201);
    deleteExpiredServiceRequests(db, Date.parse('2027-01-01T09:59:59.999Z'));
    assert.equal(rows().length, 1);
    deleteExpiredServiceRequests(db, Date.parse('2027-01-01T10:00:00.000Z'));
    assert.equal(rows().length, 0);
  });

  it('addresses the email only to the service inbox, with replies to the shopper', () => {
    const email = buildServiceEmail({
      id: 'abc',
      name: 'Guest Customer',
      email: 'guest@example.com',
      orderNumber: '',
      message: 'Der Hammer ist defekt.',
      submittedAt: '2026-12-30T10:00:00.000Z',
    }, { from: 'shop@example.com', to: 'service@example.com' });

    assert.equal(email.to, 'service@example.com');
    assert.equal(email.cc, undefined);
    assert.equal(email.bcc, undefined);
    assert.equal(email.replyTo.address, 'guest@example.com');
    assert.match(email.text, /Der Hammer ist defekt\./);
  });

  it('fails delivery when the mail settings are missing', async () => {
    await assert.rejects(createServiceMailer({})({}), /not configured/);
  });
});
