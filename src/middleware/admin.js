// El rol se consulta en la base de datos en cada petición: si a alguien se le
// retira el permiso, deja de tenerlo aunque su token siga vigente.
export function requireAdmin(db) {
  return (req, res, next) => {
    const user = db.prepare('SELECT role FROM users WHERE id = ?').get(req.user?.id ?? -1);
    if (user?.role !== 'admin') return res.status(403).json({ error: 'No autorizado' });
    next();
  };
}
