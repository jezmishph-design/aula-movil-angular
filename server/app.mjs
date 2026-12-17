import express from 'express';
import cors from 'cors';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const seed = JSON.parse(readFileSync(new URL('./catalog.seed.json', import.meta.url), 'utf8'));
export const defaultDatabasePath = fileURLToPath(new URL('./data/catalog.sqlite', import.meta.url));
export function createApp({ databasePath = defaultDatabasePath } = {}) {
  if (databasePath !== ':memory:') mkdirSync(dirname(databasePath), { recursive: true });
  const db = new DatabaseSync(databasePath);
  db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
  const insert = db.prepare('INSERT OR IGNORE INTO courses (id, payload, search_text) VALUES (?, ?, ?)');
  for (const course of seed.courses) insert.run(course.id, JSON.stringify(course), normalize(course.title + ' ' + course.category));
  const app = express();
  app.disable('x-powered-by');
  app.set('query parser', 'simple');
  const origins = (process.env.AULA_WEB_ORIGIN || 'http://localhost:4200,http://127.0.0.1:4200').split(',').map(value => value.trim());
  app.use(cors({ origin: (origin, done) => done(null, !origin || origins.includes(origin)),
    allowedHeaders: ['Content-Type', 'ngrok-skip-browser-warning'], methods: ['GET', 'POST', 'OPTIONS'] }));
  app.get('/api/health', (_req, res) => res.json({ ok: true, database: 'SQLite' }));
  app.get('/api/courses', (req, res) => {
    const query = req.query.q ?? '';
    if (typeof query !== 'string' || query.trim().length > 100) return res.status(400).json({ error: 'q debe ser un texto de hasta 100 caracteres.' });
    const term = query.trim();
    // INSTR trata %, _ y comillas literalmente; el valor se enlaza como parámetro.
    const items = db.prepare('SELECT payload FROM courses WHERE INSTR(search_text, ?) > 0 ORDER BY id DESC').all(normalize(term)).map(row => JSON.parse(row.payload));
    db.prepare('INSERT INTO search_history (query, result_count) VALUES (?, ?)').run(term, items.length);
    res.json({ items, total: items.length, query: term });
  });
  app.get('/api/courses/:id', (req, res) => {
    if (!/^[1-9]\d*$/.test(req.params.id) || !Number.isSafeInteger(Number(req.params.id))) return res.status(400).json({ error: 'Identificador inválido.' });
    const row = db.prepare('SELECT payload FROM courses WHERE id = ?').get(Number(req.params.id));
    if (!row) return res.status(404).json({ error: 'Curso no encontrado.' });
    res.json(JSON.parse(row.payload));
  });
  app.post('/api/courses/practice', (_req, res) => {
    // Es una operación de demostración: agrega un taller del banco local al SQLite.
    db.exec('BEGIN IMMEDIATE');
    try {
      const id = Number(db.prepare('SELECT COALESCE(MAX(id), 0) + 1 AS id FROM courses').get().id);
      const template = seed.practices[Math.floor(Math.random() * seed.practices.length)];
      const course = { ...template, id, title: template.title + ' · práctica ' + (id - seed.courses.length) };
      insert.run(id, JSON.stringify(course), normalize(course.title + ' ' + course.category));
      db.exec('COMMIT');
      res.status(201).json(course);
    } catch (error) { db.exec('ROLLBACK'); throw error; }
  });
  app.get('/api/stats', (_req, res) => res.json({
    courses: Number(db.prepare('SELECT COUNT(*) AS count FROM courses').get().count),
    searches: Number(db.prepare('SELECT COUNT(*) AS count FROM search_history').get().count)
  }));
  app.use((_req, res) => res.status(404).json({ error: 'Ruta no encontrada.' }));
  app.use((error, _req, res, _next) => {
    console.error('Error de API:', error.message);
    res.status(500).json({ error: 'No se pudo completar la operación.' });
  });
  return { app, db, close: () => db.close() };
}
