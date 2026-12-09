import { createApp } from './app.js';
import { config } from './config.js';

const app = await createApp();
// Solo escucha en local: es una aplicación de prácticas
app.listen(config.port, '127.0.0.1', () => {
  console.log(`MercaNube en http://127.0.0.1:${config.port}`);
});
