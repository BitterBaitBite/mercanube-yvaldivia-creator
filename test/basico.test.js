import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';

let server;
let url;

before(async () => {
  const app = await createApp();
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  url = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

const post = (path, body) => fetch(url + path, {
  method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
});

test('lista los productos', async () => {
  const res = await fetch(`${url}/api/products`);
  assert.equal(res.status, 200);
  assert.equal((await res.json()).length, 3);
});

test('registro, login y perfil', async () => {
  // Credenciales de prueba, solo válidas en la base de datos en memoria
  const user = { email: 'prueba@example.test', password: 'clave-de-prueba-123', name: 'Prueba' };
  assert.equal((await post('/api/register', user)).status, 201);
  const login = await post('/api/login', user);
  assert.equal(login.status, 200);
  const { token } = await login.json();
  const me = await fetch(`${url}/api/me`, { headers: { authorization: `Bearer ${token}` } });
  assert.equal((await me.json()).email, user.email);
});

test('las rutas privadas exigen autenticación', async () => {
  assert.equal((await fetch(`${url}/api/orders`)).status, 401);
});
