import { logger } from './logger.js';

// Simulación del proveedor de correo (no se hacen llamadas de red)
export function sendMail({ to, subject }) {
  const apiKey = process.env.MAIL_API_KEY;
  if (!apiKey) {
    logger.info('Correo no enviado: falta MAIL_API_KEY', { subject });
    return false;
  }
  logger.info('Correo enviado', { subject, domain: to.split('@')[1] });
  return true;
}
