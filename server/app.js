import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import express from 'express';
import session from 'express-session';
import { createServiceMailer } from './mailer.js';
import { createServiceRequests } from './service-requests.js';

const clientDist = fileURLToPath(new URL('../dist/client/', import.meta.url));

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email };
}

function cleanText(value, maxLength) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

function validEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validRequestId(value) {
  return typeof value === 'string' && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(value);
}

function regenerateSession(req) {
  const cart = req.session.cart;
  return new Promise((resolve, reject) => {
    req.session.regenerate((error) => {
      if (error) return reject(error);
      if (cart) req.session.cart = cart;
      resolve();
    });
  });
}

function getCart(db, cart = {}) {
  const items = [];
  for (const [id, quantity] of Object.entries(cart)) {
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(Number(id));
    if (!product) continue;
    items.push({
      id: product.id,
      name: product.name,
      category: product.category,
      priceCents: product.price_cents,
      stock: product.stock,
      icon: product.icon,
      quantity,
      lineTotalCents: product.price_cents * quantity,
    });
  }

  return {
    items,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    totalCents: items.reduce((sum, item) => sum + item.lineTotalCents, 0),
  };
}

export function createApp(db, options = {}) {
  const app = express();
  const api = express.Router();
  const sessionSecret = options.sessionSecret ?? process.env.SESSION_SECRET ?? 'local-development-secret-change-me';
  const serviceRequests = createServiceRequests({
    db,
    sendEmail: options.sendServiceEmail ?? createServiceMailer(),
    now: options.now,
  });
  const staticDir = options.clientDist ?? clientDist;

  app.disable('x-powered-by');
  app.use(express.json({ limit: '20kb' }));
  app.use(session({
    name: 'toolshop.sid',
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: app.get('env') === 'production',
      maxAge: 1000 * 60 * 60 * 24,
    },
  }));

  api.get('/health', (_req, res) => res.json({ status: 'ok' }));

  api.get('/products', (_req, res) => {
    const products = db.prepare(`
      SELECT id, name, category, description, price_cents AS priceCents, stock, icon
      FROM products
      ORDER BY id
    `).all();
    res.json(products);
  });

  api.get('/products/:id', (req, res, next) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) {
      return next(new HttpError(404, 'Produkt nicht gefunden.'));
    }

    const product = db.prepare(`
      SELECT id, name, category, description, price_cents AS priceCents, stock, icon
      FROM products
      WHERE id = ?
    `).get(id);
    if (!product) return next(new HttpError(404, 'Produkt nicht gefunden.'));
    res.json(product);
  });

  api.get('/auth/me', (req, res) => {
    if (!req.session.userId) return res.json({ user: null });
    const user = db.prepare('SELECT id, name, email FROM users WHERE id = ?').get(req.session.userId);
    if (!user) {
      delete req.session.userId;
      return res.json({ user: null });
    }
    res.json({ user });
  });

  api.post('/auth/register', async (req, res, next) => {
    try {
      const name = cleanText(req.body?.name, 100);
      const email = cleanText(req.body?.email, 254).toLowerCase();
      const password = typeof req.body?.password === 'string' ? req.body.password : '';

      if (name.length < 2 || !validEmail(email) || password.length < 8 || password.length > 128) {
        throw new HttpError(400, 'Bitte Name, gültige E-Mail-Adresse und ein Passwort mit 8 bis 128 Zeichen eingeben.');
      }

      const passwordHash = await bcrypt.hash(password, 12);
      let result;
      try {
        result = db.prepare(`
          INSERT INTO users (name, email, password_hash)
          VALUES (?, ?, ?)
        `).run(name, email, passwordHash);
      } catch (error) {
        if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
          throw new HttpError(409, 'Für diese E-Mail-Adresse besteht bereits ein Konto.');
        }
        throw error;
      }

      await regenerateSession(req);
      req.session.userId = Number(result.lastInsertRowid);
      res.status(201).json({
        user: { id: Number(result.lastInsertRowid), name, email },
      });
    } catch (error) {
      next(error);
    }
  });

  api.post('/auth/login', async (req, res, next) => {
    try {
      const email = cleanText(req.body?.email, 254).toLowerCase();
      const password = typeof req.body?.password === 'string' ? req.body.password : '';
      const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

      if (!user || !(await bcrypt.compare(password, user.password_hash))) {
        throw new HttpError(401, 'E-Mail-Adresse oder Passwort ist nicht korrekt.');
      }

      await regenerateSession(req);
      req.session.userId = user.id;
      res.json({ user: publicUser(user) });
    } catch (error) {
      next(error);
    }
  });

  api.post('/auth/logout', (req, res, next) => {
    req.session.destroy((error) => {
      if (error) return next(error);
      res.clearCookie('toolshop.sid', { httpOnly: true, sameSite: 'lax' });
      res.status(204).end();
    });
  });

  api.get('/cart', (req, res) => {
    res.json(getCart(db, req.session.cart));
  });

  api.post('/cart/items', (req, res, next) => {
    const productId = Number(req.body?.productId);
    const quantity = Number(req.body?.quantity ?? 1);
    if (!Number.isSafeInteger(productId) || !Number.isSafeInteger(quantity) || quantity < 1) {
      return next(new HttpError(400, 'Produkt oder Menge ist ungültig.'));
    }

    const product = db.prepare('SELECT id, stock FROM products WHERE id = ?').get(productId);
    if (!product) return next(new HttpError(404, 'Produkt nicht gefunden.'));
    const cart = req.session.cart ?? {};
    const newQuantity = (cart[productId] ?? 0) + quantity;
    if (newQuantity > product.stock) {
      return next(new HttpError(409, 'Die gewünschte Menge ist nicht auf Lager.'));
    }

    cart[productId] = newQuantity;
    req.session.cart = cart;
    res.status(201).json(getCart(db, cart));
  });

  api.patch('/cart/items/:productId', (req, res, next) => {
    const productId = Number(req.params.productId);
    const quantity = Number(req.body?.quantity);
    if (!Number.isSafeInteger(productId) || !Number.isSafeInteger(quantity) || quantity < 1) {
      return next(new HttpError(400, 'Produkt oder Menge ist ungültig.'));
    }

    const product = db.prepare('SELECT id, stock FROM products WHERE id = ?').get(productId);
    if (!product) return next(new HttpError(404, 'Produkt nicht gefunden.'));
    if (quantity > product.stock) {
      return next(new HttpError(409, 'Die gewünschte Menge ist nicht auf Lager.'));
    }

    const cart = req.session.cart ?? {};
    if (!cart[productId]) return next(new HttpError(404, 'Produkt ist nicht im Warenkorb.'));
    cart[productId] = quantity;
    req.session.cart = cart;
    res.json(getCart(db, cart));
  });

  api.delete('/cart/items/:productId', (req, res) => {
    const cart = req.session.cart ?? {};
    delete cart[Number(req.params.productId)];
    req.session.cart = cart;
    res.json(getCart(db, cart));
  });

  api.post('/orders', (req, res, next) => {
    try {
      const name = cleanText(req.body?.name, 100);
      const email = cleanText(req.body?.email, 254).toLowerCase();
      const address = cleanText(req.body?.address, 300);
      if (name.length < 2 || !validEmail(email) || address.length < 5) {
        throw new HttpError(400, 'Bitte Name, gültige E-Mail-Adresse und Lieferadresse ausfüllen.');
      }

      const cart = req.session.cart ?? {};
      const cartEntries = Object.entries(cart);
      if (cartEntries.length === 0) throw new HttpError(400, 'Der Warenkorb ist leer.');

      const createOrder = db.transaction(() => {
        const orderItems = cartEntries.map(([id, quantity]) => {
          const product = db.prepare('SELECT * FROM products WHERE id = ?').get(Number(id));
          if (!product || !Number.isSafeInteger(quantity) || quantity < 1) {
            throw new HttpError(400, 'Ein Produkt im Warenkorb ist nicht mehr verfügbar.');
          }
          if (quantity > product.stock) {
            throw new HttpError(409, `Nicht genügend Lagerbestand für „${product.name}“.`);
          }
          return { product, quantity };
        });

        const totalCents = orderItems.reduce(
          (sum, { product, quantity }) => sum + product.price_cents * quantity,
          0,
        );
        const result = db.prepare(`
          INSERT INTO orders (user_id, customer_name, email, address, total_cents)
          VALUES (?, ?, ?, ?, ?)
        `).run(req.session.userId ?? null, name, email, address, totalCents);
        const orderId = Number(result.lastInsertRowid);
        const insertItem = db.prepare(`
          INSERT INTO order_items (order_id, product_id, product_name, price_cents, quantity)
          VALUES (?, ?, ?, ?, ?)
        `);
        const updateStock = db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?');

        for (const { product, quantity } of orderItems) {
          insertItem.run(orderId, product.id, product.name, product.price_cents, quantity);
          updateStock.run(quantity, product.id);
        }

        return { id: orderId, totalCents, itemCount: cartEntries.reduce((sum, [, qty]) => sum + qty, 0) };
      });

      const order = createOrder();
      req.session.cart = {};
      res.status(201).json({ order });
    } catch (error) {
      next(error);
    }
  });

  api.post('/service-requests', async (req, res, next) => {
    try {
      const id = req.body?.requestId;
      const name = cleanText(req.body?.name, 100);
      const email = cleanText(req.body?.email, 254).toLowerCase();
      const orderNumber = cleanText(req.body?.orderNumber, 50);
      const message = cleanText(req.body?.message, Infinity);
      if (!validRequestId(id)) throw new HttpError(400, 'Die Anfrage ist ungültig. Bitte lade die Seite neu.');
      if (name.length < 2 || !validEmail(email) || !message) {
        throw new HttpError(400, 'Bitte Name, gültige E-Mail-Adresse und Nachricht ausfüllen.');
      }
      if (message.length > 4000) {
        throw new HttpError(400, 'Die Nachricht darf höchstens 4000 Zeichen lang sein.');
      }

      if (!serviceRequests.store({ id, name, email, orderNumber, message })) {
        throw new HttpError(409, 'Diese Anfrage wurde bereits mit anderen Angaben gesendet.');
      }
      try {
        await serviceRequests.deliver(id);
      } catch (error) {
        console.error('Service request delivery failed:', error.message);
        throw new HttpError(502, 'Deine Anfrage konnte nicht zugestellt werden. Bitte versuche es erneut.');
      }
      res.status(201).json({ delivered: true });
    } catch (error) {
      next(error);
    }
  });

  app.use('/api', api);
  app.use('/api', (_req, res) => res.status(404).json({ error: 'API-Endpunkt nicht gefunden.' }));
  app.use(express.static(staticDir));
  app.get('*', (_req, res) => res.sendFile(path.join(staticDir, 'index.html')));

  app.use((error, _req, res, _next) => {
    if (res.headersSent) return;
    if (error instanceof HttpError) {
      return res.status(error.status).json({ error: error.message });
    }
    if (error.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Ungültige JSON-Anfrage.' });
    }
    console.error(error);
    res.status(500).json({ error: 'Interner Serverfehler.' });
  });

  return app;
}
