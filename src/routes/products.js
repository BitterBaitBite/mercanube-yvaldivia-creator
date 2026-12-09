export default function register(app, { db }) {
  app.get('/api/products', (req, res) => {
    res.json(db.prepare('SELECT id, name, description, price, stock FROM products ORDER BY name').all());
  });
}
