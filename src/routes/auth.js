import { checkPassword, hashPassword } from '../lib/passwords.js';
import { signToken } from '../middleware/auth.js';

export default function register(app, { db }) {
  app.post('/api/register', (req, res) => {
    const { email, password, name } = req.body ?? {};
    if (typeof email !== 'string' || typeof password !== 'string' || typeof name !== 'string'
      || !email.includes('@') || password.length < 10 || !name.trim()) {
      return res.status(400).json({ error: 'Datos no válidos' });
    }
    if (db.prepare('SELECT 1 FROM users WHERE email = ?').get(email)) {
      return res.status(409).json({ error: 'No se puede crear la cuenta' });
    }
    db.prepare('INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)')
      .run(email, hashPassword(password), name.trim());
    res.status(201).json({ ok: true });
  });

  app.post('/api/login', (req, res) => {
    const { email, password } = req.body ?? {};
    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ error: 'Datos no válidos' });
    }
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user || !checkPassword(password, user.password_hash)) {
      return res.status(401).json({ error: 'Credenciales incorrectas' });
    }
    res.json({ token: signToken(user) });
  });
}
