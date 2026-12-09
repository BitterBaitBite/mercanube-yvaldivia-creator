import { randomBytes } from 'node:crypto';

export const config = {
  port: Number(process.env.PORT ?? 3000),
  // Si no se define JWT_SECRET se genera uno aleatorio en cada arranque
  jwtSecret: process.env.JWT_SECRET ?? randomBytes(32).toString('hex'),
};
