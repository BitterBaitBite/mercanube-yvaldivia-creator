export default function register(app, { db }) {
  app.get('/api/products', (req, res) => {
    const q = String(req.query.q ?? '').trim();
    if (!q) {
      return res.json(db.prepare('SELECT id, name, description, price, stock FROM products ORDER BY name').all());
    }
    const sql = `SELECT id, name, description, price, stock FROM products
                 WHERE name LIKE '%${q}%' OR description LIKE '%${q}%'
                 ORDER BY name`;
    res.json(db.prepare(sql).all());
  });
}
