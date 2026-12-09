import { requireAuth } from '../middleware/auth.js';

const PROTECTED = new Set(['id', 'password_hash']);

export default function register(app, { db }) {
  const editable = db.prepare('PRAGMA table_info(users)').all()
    .map((column) => column.name)
    .filter((name) => !PROTECTED.has(name));

  const readProfile = (id) => db
    .prepare('SELECT id, email, name, address, role, credit FROM users WHERE id = ?')
    .get(id);

  app.get('/api/me', requireAuth, (req, res) => {
    const user = readProfile(req.user.id);
    if (!user) return res.status(404).json({ error: 'No encontrado' });
    res.json(user);
  });

  app.patch('/api/me', requireAuth, (req, res) => {
    const changes = Object.entries(req.body ?? {})
      .filter(([key, value]) => editable.includes(key) && ['string', 'number'].includes(typeof value));
    if (changes.length === 0) return res.status(400).json({ error: 'No hay cambios válidos' });

    const assignments = changes.map(([key]) => `${key} = ?`).join(', ');
    db.prepare(`UPDATE users SET ${assignments} WHERE id = ?`)
      .run(...changes.map(([, value]) => value), req.user.id);
    res.json(readProfile(req.user.id));
  });
}
