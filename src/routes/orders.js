import { requireAuth } from '../middleware/auth.js';

export default function register(app, { db }) {
  app.get('/api/orders', requireAuth, (req, res) => {
    res.json(db.prepare('SELECT id, product_id, quantity, total, status FROM orders WHERE user_id = ?')
      .all(req.user.id));
  });

  app.get('/api/orders/:id', requireAuth, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Identificador no válido' });

    const order = db.prepare(`SELECT o.id, o.quantity, o.total, o.status, o.shipping_address, p.name AS product
                              FROM orders o JOIN products p ON p.id = o.product_id
                              WHERE o.id = ?`).get(id);
    if (!order) return res.status(404).json({ error: 'Pedido no encontrado' });
    res.json(order);
  });
}
