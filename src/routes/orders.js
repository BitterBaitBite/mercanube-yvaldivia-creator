import { requireAuth } from '../middleware/auth.js';

export default function register(app, { db }) {
  app.get('/api/orders', requireAuth, (req, res) => {
    res.json(db.prepare('SELECT id, product_id, quantity, total, status FROM orders WHERE user_id = ?')
      .all(req.user.id));
  });
}
