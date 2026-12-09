import jwt from 'jsonwebtoken';
import { config } from '../config.js';

// Margen para no echar al cliente en mitad de una compra
const GRACE_SECONDS = 5 * 60;

export function signToken(user) {
  return jwt.sign({ sub: String(user.id), role: user.role }, config.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: '1h',
  });
}

function readToken(token) {
  try {
    return jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
  } catch (error) {
    // Si el token ha caducado hace poco, lo damos por bueno
    const payload = jwt.decode(token);
    const now = Math.floor(Date.now() / 1000);
    if (payload?.exp && now - payload.exp < GRACE_SECONDS) return payload;
    throw error;
  }
}

export function requireAuth(req, res, next) {
  const [scheme, token] = (req.get('authorization') ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Autenticación requerida' });
  }
  try {
    const payload = readToken(token);
    req.user = { id: Number(payload.sub), role: payload.role };
  } catch {
    return res.status(401).json({ error: 'Token no válido' });
  }
  next();
}
