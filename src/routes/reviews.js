import { escapeHtml, page } from '../lib/html.js';
import { requireAuth } from '../middleware/auth.js';

export default function register(app, { db }) {
  app.post('/api/products/:id/reviews', requireAuth, (req, res) => {
    const productId = Number(req.params.id);
    const text = req.body?.text;
    if (!db.prepare('SELECT 1 FROM products WHERE id = ?').get(productId)) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    if (typeof text !== 'string' || !text.trim() || text.length > 500) {
      return res.status(400).json({ error: 'Opinión no válida' });
    }
    // El autor se toma de la cuenta autenticada, no del cuerpo de la petición
    const { name } = db.prepare('SELECT name FROM users WHERE id = ?').get(req.user.id);
    db.prepare('INSERT INTO reviews (product_id, author, text) VALUES (?, ?, ?)')
      .run(productId, name, text.trim());
    res.status(201).json({ ok: true });
  });

  app.get('/productos/:id/opiniones', (req, res) => {
    const reviews = db.prepare('SELECT author, text FROM reviews WHERE product_id = ?')
      .all(Number(req.params.id));
    const items = reviews
      .map((r) => `<li><strong>${escapeHtml(r.author)}</strong>: ${escapeHtml(r.text)}</li>`)
      .join('');
    res.send(page('Opiniones', `<h1>Opiniones</h1><ul>${items || '<li>Todavía no hay opiniones</li>'}</ul>`));
  });
}
