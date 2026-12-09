import { escapeHtml, page } from '../lib/html.js';

export default function register(app, { db }) {
  app.get('/buscar', (req, res) => {
    const q = String(req.query.q ?? '').slice(0, 200);
    const products = db.prepare('SELECT name, price FROM products WHERE name LIKE ?').all(`%${q}%`);
    const items = products
      .map((p) => `<li>${escapeHtml(p.name)} — ${p.price.toFixed(2)} €</li>`)
      .join('');
    res.send(page('Buscar', `
      <h1>Resultados para: ${q}</h1>
      <ul>${items || '<li>No hay productos</li>'}</ul>
    `));
  });
}
