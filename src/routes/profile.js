import { requireAuth } from '../middleware/auth.js';

export default function register(app, { db }) {
  app.get('/api/me', requireAuth, (req, res) => {
    const user = db.prepare('SELECT id, email, name, address, role, credit FROM users WHERE id = ?')
      .get(req.user.id);
    if (!user) return res.status(404).json({ error: 'No encontrado' });
    res.json(user);
  });
}
