import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';

const initialProducts = [
  {
    name: 'Kombizange',
    category: 'Handwerkzeug',
    description: 'Robuste Zange für Greif-, Biege- und Schneidarbeiten.',
    priceCents: 1415,
    stock: 25,
    icon: '🔧',
  },
  {
    name: 'Klauenhammer',
    category: 'Handwerkzeug',
    description: 'Ausgewogener Hammer für Werkstatt und Haushalt.',
    priceCents: 1341,
    stock: 18,
    icon: '🔨',
  },
  {
    name: 'Holzsäge',
    category: 'Handwerkzeug',
    description: 'Universalsäge mit gehärtetem Sägeblatt.',
    priceCents: 1218,
    stock: 12,
    icon: '🪚',
  },
  {
    name: 'Rollmaßband 5 m',
    category: 'Messen',
    description: 'Kompaktes Maßband mit gut lesbarer Skala.',
    priceCents: 1007,
    stock: 30,
    icon: '📏',
  },
  {
    name: 'Schraubendreher-Set',
    category: 'Handwerkzeug',
    description: 'Praktisches Set für gängige Schraubenprofile.',
    priceCents: 1296,
    stock: 20,
    icon: '🪛',
  },
  {
    name: 'Akkuschrauber',
    category: 'Elektrowerkzeug',
    description: 'Leichter Akkuschrauber für Montagearbeiten.',
    priceCents: 6490,
    stock: 8,
    icon: '🔩',
  },
];

export function createDatabase(filename = ':memory:') {
  if (filename !== ':memory:') {
    fs.mkdirSync(path.dirname(path.resolve(filename)), { recursive: true });
  }

  const db = new Database(filename);
  db.pragma('foreign_keys = ON');
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      price_cents INTEGER NOT NULL CHECK (price_cents >= 0),
      stock INTEGER NOT NULL CHECK (stock >= 0),
      icon TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      customer_name TEXT NOT NULL,
      email TEXT NOT NULL,
      address TEXT NOT NULL,
      total_cents INTEGER NOT NULL CHECK (total_cents >= 0),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
      product_name TEXT NOT NULL,
      price_cents INTEGER NOT NULL,
      quantity INTEGER NOT NULL CHECK (quantity > 0)
    );

    CREATE TABLE IF NOT EXISTS service_requests (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      order_number TEXT NOT NULL,
      message TEXT NOT NULL,
      submitted_at TEXT NOT NULL,
      delivered_at TEXT
    );
  `);

  const productCount = db.prepare('SELECT COUNT(*) AS count FROM products').get().count;
  if (productCount === 0) {
    const insertProduct = db.prepare(`
      INSERT INTO products (name, category, description, price_cents, stock, icon)
      VALUES (@name, @category, @description, @priceCents, @stock, @icon)
    `);
    const seedProducts = db.transaction((products) => {
      for (const product of products) insertProduct.run(product);
    });
    seedProducts(initialProducts);
  }

  return db;
}
