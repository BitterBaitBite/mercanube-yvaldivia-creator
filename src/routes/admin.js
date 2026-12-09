import { logger } from '../lib/logger.js';
import { requireAdmin } from '../middleware/admin.js';
import { requireAuth } from '../middleware/auth.js';

export default function register(app, { db }) {
  const adminOnly = [requireAuth, requireAdmin(db)];

  app.get('/api/admin/users', ...adminOnly, (req, res) => {
    logger.info('Listado de usuarios consultado', { adminId: req.user.id });
    res.json(db.prepare('SELECT id, email, name, role FROM users ORDER BY id').all());
  });

  app.delete('/api/admin/reviews/:id', ...adminOnly, (req, res) => {
    const result = db.prepare('DELETE FROM reviews WHERE id = ?').run(Number(req.params.id));
    if (result.changes === 0) return res.status(404).json({ error: 'Opinión no encontrada' });
    logger.info('Opinión eliminada', { adminId: req.user.id, reviewId: Number(req.params.id) });
    res.status(204).end();
  });
}
