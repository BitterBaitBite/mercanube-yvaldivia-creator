const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;

export default function register(app, { db }) {
  app.post('/api/contact', (req, res) => {
    const { email, message } = req.body ?? {};
    if (typeof email !== 'string' || !EMAIL.test(email)) {
      return res.status(400).json({ error: 'Correo no válido' });
    }
    if (typeof message !== 'string' || message.trim().length < 5 || message.length > 2000) {
      return res.status(400).json({ error: 'El mensaje debe tener entre 5 y 2000 caracteres' });
    }
    db.prepare('INSERT INTO messages (email, message) VALUES (?, ?)').run(email, message.trim());
    res.status(201).json({ ok: true });
  });
}
