import { createHmac } from 'node:crypto';
import { config } from '../config.js';
import { requireAuth } from '../middleware/auth.js';

// Simulación de la pasarela PagoFácil (no se hacen llamadas de red)
function createPayment(orderId, amount) {
  const payload = `${config.payments.merchantId}:${orderId}:${amount}`;
  const signature = createHmac('sha256', config.payments.apiKey).update(payload).digest('hex');
  return { reference: `PF-${orderId}`, signature };
}

export default function register(app, { db }) {
  app.post('/api/payments', requireAuth, (req, res) => {
    const order = db.prepare('SELECT id, total FROM orders WHERE id = ? AND user_id = ?')
      .get(Number(req.body?.orderId), req.user.id);
    if (!order) return res.status(404).json({ error: 'Pedido no encontrado' });
    res.status(201).json(createPayment(order.id, order.total));
  });
}
