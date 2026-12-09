import { checkPassword, hashPassword } from '../lib/passwords.js';
import { signToken } from '../middleware/auth.js';
import { logger } from '../lib/logger.js';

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
    logger.info('Nueva cuenta creada', { email, ip: req.ip });
    res.status(201).json({ ok: true });
  });

  app.post('/api/login', (req, res) => {
    const { email, password } = req.body ?? {};
    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ error: 'Datos no válidos' });
    }
    logger.info('Intento de acceso', { ip: req.ip, userAgent: req.get('user-agent'), request: req.body });
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user || !checkPassword(password, user.password_hash)) {
      logger.info('Acceso denegado', { email, ip: req.ip });
      return res.status(401).json({ error: 'Credenciales incorrectas' });
    }
    logger.info('Acceso correcto', { userId: user.id, ip: req.ip });
    res.json({ token: signToken(user) });
  });
}
