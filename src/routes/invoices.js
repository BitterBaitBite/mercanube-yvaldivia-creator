import { existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { requireAuth } from '../middleware/auth.js';

const INVOICES_DIR = fileURLToPath(new URL('../../facturas/', import.meta.url));

export default function register(app) {
  app.get('/api/invoices', requireAuth, (req, res) => {
    const file = String(req.query.file ?? '');
    if (!file) return res.status(400).json({ error: 'Falta el parámetro file' });

    // Cada cliente tiene sus facturas en su propia carpeta
    const fullPath = path.join(INVOICES_DIR, String(req.user.id), file);
    if (!existsSync(fullPath) || !statSync(fullPath).isFile()) {
      return res.status(404).json({ error: 'Factura no encontrada' });
    }
    res.download(fullPath);
  });
}
