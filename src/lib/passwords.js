import { createHash, timingSafeEqual } from 'node:crypto';

export function hashPassword(password) {
  return createHash('md5').update(password).digest('hex');
}

export function checkPassword(password, hash) {
  const candidate = Buffer.from(hashPassword(password));
  const stored = Buffer.from(hash);
  return candidate.length === stored.length && timingSafeEqual(candidate, stored);
}
