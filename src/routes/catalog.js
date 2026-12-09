const SORT_COLUMNS = new Map([
  ['nombre', 'name'],
  ['precio', 'price'],
  ['stock', 'stock'],
]);

export default function register(app, { db }) {
  app.get('/api/catalog', (req, res) => {
    const column = SORT_COLUMNS.get(String(req.query.sort)) ?? 'name';
    const direction = req.query.dir === 'desc' ? 'DESC' : 'ASC';
    const maxPrice = Number(req.query.max) || 1_000_000;

    const sql = `SELECT id, name, price, stock FROM products
                 WHERE price <= ?
                 ORDER BY ${column} ${direction}`;
    res.json(db.prepare(sql).all(maxPrice));
  });
}
