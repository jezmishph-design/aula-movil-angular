// Servidor local para pruebas del build web (incluye fallback de rutas Angular).
import express from 'express';
import { resolve } from 'node:path';
const app = express();
const root = resolve(import.meta.dirname, '../dist/web/browser');
app.use(express.static(root));
app.get('/{*path}', (_request, response) => response.sendFile(resolve(root, 'index.html')));
app.listen(4200, '127.0.0.1', () => console.log('Web de pruebas: http://127.0.0.1:4200'));
