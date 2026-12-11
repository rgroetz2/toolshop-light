import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../server/app.js';
import { createDatabase } from '../server/database.js';

describe('shop API', () => {
  let db;
  let app;

  beforeEach(() => {
    db = createDatabase();
    app = createApp(db, { sessionSecret: 'test-secret' });
  });

  afterEach(() => db.close());

  it('lists seeded products and returns a product detail', async () => {
    const list = await request(app).get('/api/products').expect(200);
    assert.equal(list.body.length, 6);

    const detail = await request(app).get('/api/products/1').expect(200);
    assert.equal(detail.body.name, 'Kombizange');
    assert.equal(detail.body.priceCents, 1415);
  });

  it('registers a user, hashes the password, and rejects duplicate email', async () => {
    const agent = request.agent(app);
    await agent.post('/api/cart/items').send({ productId: 1, quantity: 1 }).expect(201);
    const response = await agent.post('/api/auth/register').send({
      name: 'Test User',
      email: 'test@example.com',
      password: 'secure-pass-123',
    }).expect(201);

    assert.equal(response.body.user.email, 'test@example.com');
    assert.notEqual(
      db.prepare('SELECT password_hash FROM users WHERE email = ?').get('test@example.com').password_hash,
      'secure-pass-123',
    );
    await agent.get('/api/auth/me').expect(200).expect(({ body }) => {
      assert.equal(body.user.name, 'Test User');
    });
    await agent.get('/api/cart').expect(200).expect(({ body }) => {
      assert.equal(body.itemCount, 1);
    });
    await agent.post('/api/auth/register').send({
      name: 'Another User',
      email: 'TEST@example.com',
      password: 'secure-pass-123',
    }).expect(409);
  });

  it('validates registration and credentials', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'A',
      email: 'not-an-email',
      password: 'short',
    }).expect(400);

    await request(app).post('/api/auth/login').send({
      email: 'missing@example.com',
      password: 'secure-pass-123',
    }).expect(401);
  });

  it('uses database prices, creates a guest order, reduces stock, and empties the cart', async () => {
    const agent = request.agent(app);
    await agent.post('/api/cart/items').send({ productId: 1, quantity: 2, priceCents: 1 }).expect(201);
    await agent.post('/api/orders').send({
      name: 'Guest Customer',
      email: 'guest@example.com',
      address: '1 Sample Street, London',
    }).expect(201).expect(({ body }) => {
      assert.equal(body.order.totalCents, 2830);
      assert.equal(body.order.itemCount, 2);
    });

    assert.equal(db.prepare('SELECT stock FROM products WHERE id = 1').get().stock, 23);
    assert.equal(db.prepare('SELECT COUNT(*) AS count FROM orders').get().count, 1);
    await agent.get('/api/cart').expect(200).expect(({ body }) => {
      assert.equal(body.itemCount, 0);
      assert.equal(body.totalCents, 0);
    });
  });

  it('rejects overselling and malformed checkout details', async () => {
    const agent = request.agent(app);
    await agent.post('/api/cart/items').send({ productId: 1, quantity: 26 }).expect(409);
    await agent.post('/api/cart/items').send({ productId: 1, quantity: 1 }).expect(201);
    await agent.post('/api/orders').send({
      name: 'Customer',
      email: 'wrong',
      address: '',
    }).expect(400);
    assert.equal(db.prepare('SELECT COUNT(*) AS count FROM orders').get().count, 0);
  });

  it('logs a user in and out', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/register').send({
      name: 'Test User',
      email: 'test@example.com',
      password: 'secure-pass-123',
    }).expect(201);
    await agent.post('/api/auth/logout').expect(204);
    await agent.get('/api/auth/me').expect(200).expect(({ body }) => {
      assert.equal(body.user, null);
    });
    await agent.post('/api/auth/login').send({
      email: 'test@example.com',
      password: 'secure-pass-123',
    }).expect(200);
  });
});
