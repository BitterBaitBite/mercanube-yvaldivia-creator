import { sendMail } from '../lib/mailer.js';
import { requireAuth } from '../middleware/auth.js';

export default function register(app, { db }) {
  app.post('/api/orders/:id/notify', requireAuth, (req, res) => {
    const order = db.prepare('SELECT id, status FROM orders WHERE id = ? AND user_id = ?')
      .get(Number(req.params.id), req.user.id);
    if (!order) return res.status(404).json({ error: 'Pedido no encontrado' });
    // El destinatario es siempre el correo de la propia cuenta
    const { email } = db.prepare('SELECT email FROM users WHERE id = ?').get(req.user.id);
    const sent = sendMail({ to: email, subject: `Pedido ${order.id}: ${order.status}` });
    res.json({ sent });
  });
}
