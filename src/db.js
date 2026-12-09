import { DatabaseSync } from 'node:sqlite';
import { randomBytes } from 'node:crypto';
import { hashPassword } from './lib/passwords.js';

// Base de datos en memoria con datos ficticios
export function createDb() {
  const db = new DatabaseSync(':memory:');
  db.exec(`
    CREATE TABLE users (
      id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL,
      name TEXT NOT NULL, address TEXT NOT NULL DEFAULT '',
      role TEXT NOT NULL DEFAULT 'customer', credit REAL NOT NULL DEFAULT 0
    );
    CREATE TABLE products (
      id INTEGER PRIMARY KEY, name TEXT NOT NULL, description TEXT NOT NULL,
      price REAL NOT NULL, stock INTEGER NOT NULL, internal_cost REAL NOT NULL
    );
    CREATE TABLE orders (
      id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL, product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL, total REAL NOT NULL, shipping_address TEXT NOT NULL,
      status TEXT NOT NULL
    );
    CREATE TABLE reviews (
      id INTEGER PRIMARY KEY, product_id INTEGER NOT NULL, author TEXT NOT NULL, text TEXT NOT NULL
    );
    CREATE TABLE messages (
      id INTEGER PRIMARY KEY, email TEXT NOT NULL, message TEXT NOT NULL
    );
  `);

  // Contraseñas de demostración: si no se define DEMO_PASSWORD son aleatorias
  const demoHash = () => hashPassword(process.env.DEMO_PASSWORD ?? randomBytes(12).toString('hex'));
  const addUser = db.prepare(
    'INSERT INTO users (id, email, password_hash, name, address, role) VALUES (?, ?, ?, ?, ?, ?)',
  );
  addUser.run(1, 'admin@mercanube.test', demoHash(), 'Administración', 'Oficina central', 'admin');
  addUser.run(2, 'ana@example.test', demoHash(), 'Ana', 'Calle Mayor 1', 'customer');
  addUser.run(3, 'luis@example.test', demoHash(), 'Luis', 'Avenida del Puerto 22', 'customer');

  const addProduct = db.prepare(
    'INSERT INTO products (id, name, description, price, stock, internal_cost) VALUES (?, ?, ?, ?, ?, ?)',
  );
  addProduct.run(1, 'Teclado mecánico', 'Interruptores marrones', 79.9, 25, 41);
  addProduct.run(2, 'Ratón inalámbrico', 'Seis botones', 29.5, 60, 12);
  addProduct.run(3, 'Monitor 27 pulgadas', 'Panel IPS', 219, 8, 150);

  const addOrder = db.prepare('INSERT INTO orders VALUES (?, ?, ?, ?, ?, ?, ?)');
  addOrder.run(1001, 2, 1, 1, 79.9, 'Calle Mayor 1', 'enviado');
  addOrder.run(1002, 3, 3, 1, 219, 'Avenida del Puerto 22', 'pendiente');

  return db;
}
