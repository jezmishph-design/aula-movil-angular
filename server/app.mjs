import express from 'express';
import cors from 'cors';
import { timingSafeEqual } from 'node:crypto';
import { rateLimit } from './limits.mjs';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const seed = JSON.parse(readFileSync(new URL('./catalog.seed.json', import.meta.url), 'utf8'));
export const defaultDatabasePath = fileURLToPath(new URL('./data/catalog.sqlite', import.meta.url));
export function createApp({ databasePath = defaultDatabasePath,
  writeToken = process.env.AULA_WRITE_TOKEN || '', allowLocalWrites = process.env.AULA_ALLOW_LOCAL_WRITES !== 'false',
  readLimit = 120, writeLimit = 5, maxCourses = 200, historyLimit = 1000, clock = Date.now } = {}) {
  if (writeToken && (writeToken.length < 16 || writeToken.length > 256 || /\s/.test(writeToken))) throw new Error('AULA_WRITE_TOKEN debe tener entre 16 y 256 caracteres sin espacios.');
  if (databasePath !== ':memory:') mkdirSync(dirname(databasePath), { recursive: true });
  const db = new DatabaseSync(databasePath);
  db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
  const insert = db.prepare('INSERT OR IGNORE INTO courses (id, payload, search_text) VALUES (?, ?, ?)');
  for (const course of seed.courses) insert.run(course.id, JSON.stringify(course), normalize(course.title + ' ' + course.category));
  const app = express();
  app.disable('x-powered-by');
  app.set('query parser', 'simple');
  app.set('trust proxy', 'loopback');
  const origins = (process.env.AULA_WEB_ORIGIN || 'http://localhost:4200,http://127.0.0.1:4200').split(',').map(value => value.trim());
  app.use(cors({ origin: (origin, done) => done(null, !origin || origins.includes(origin)),
    allowedHeaders: ['Content-Type', 'ngrok-skip-browser-warning', 'Authorization'], methods: ['GET', 'POST', 'OPTIONS'] }));
  app.use('/api', rateLimit({ limit: readLimit, clock }));
  app.get('/api/health', (_req, res) => res.json({ ok: true, database: 'SQLite' }));
  app.get('/api/courses', (req, res) => {
    const query = req.query.q ?? '';
    if (typeof query !== 'string' || query.trim().length > 100) return res.status(400).json({ error: 'q debe ser un texto de hasta 100 caracteres.' });
    const pageValue = req.query.page ?? '1', sizeValue = req.query.pageSize ?? '12';
    const positive = value => typeof value === 'string' && /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value));
    if (!positive(pageValue) || !positive(sizeValue) || Number(sizeValue) > 50 || Number(pageValue) > 1000000) return res.status(400).json({ error: 'Página o tamaño inválidos. pageSize debe estar entre 1 y 50.' });
    const term = query.trim(), page = Number(pageValue), pageSize = Number(sizeValue);
    const total = Number(db.prepare('SELECT COUNT(*) AS count FROM courses WHERE INSTR(search_text, ?) > 0').get(normalize(term)).count);
    // Solo se transfieren resúmenes; las lecciones se recuperan al abrir /api/courses/:id.
    const items = db.prepare('SELECT payload FROM courses WHERE INSTR(search_text, ?) > 0 ORDER BY id DESC LIMIT ? OFFSET ?')
      .all(normalize(term), pageSize, (page - 1) * pageSize).map(row => {
        const course = JSON.parse(row.payload);
        const { id, title, category, level, minutes, description } = course;
        return { id, title, category, level, minutes, description, lessonCount: course.lessons.length };
      });
    db.prepare('INSERT INTO search_history (query, result_count) VALUES (?, ?)').run(term, total);
    db.prepare('DELETE FROM search_history WHERE id NOT IN (SELECT id FROM search_history ORDER BY id DESC LIMIT ?)').run(historyLimit);
    res.json({ items, total, query: term, page, pageSize });
  });
  app.get('/api/courses/:id', (req, res) => {
    if (!/^[1-9]\d*$/.test(req.params.id) || !Number.isSafeInteger(Number(req.params.id))) return res.status(400).json({ error: 'Identificador inválido.' });
    const row = db.prepare('SELECT payload FROM courses WHERE id = ?').get(Number(req.params.id));
    if (!row) return res.status(404).json({ error: 'Curso no encontrado.' });
    res.json(JSON.parse(row.payload));
  });
  const canWrite = (req, res, next) => {
    if (writeToken) {
      const supplied = /^Bearer ([^\s]+)$/i.exec(req.get('Authorization') ?? '')?.[1] ?? '';
      const expected = Buffer.from(writeToken), actual = Buffer.from(supplied);
      if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return res.status(401).json({ error: 'Se necesita una clave válida para crear talleres.' });
    } else {
      const remote = req.socket.remoteAddress;
      const browserOrigin = req.get('Origin');
      const forwarded = ['X-Forwarded-For','X-Forwarded-Host','X-Forwarded-Proto','Forwarded'].some(header => req.get(header));
      const directLocal = ['127.0.0.1','::1','::ffff:127.0.0.1'].includes(remote) && !forwarded && (!browserOrigin || origins.includes(browserOrigin));
      if (!allowLocalWrites || !directLocal) return res.status(403).json({ error: 'La creación externa de talleres requiere AULA_WRITE_TOKEN.' });
    }
    next();
  };
  app.post('/api/courses/practice', canWrite, rateLimit({ limit: writeLimit, clock }), (_req, res) => {
    const count = Number(db.prepare('SELECT COUNT(*) AS count FROM courses').get().count);
    if (count >= maxCourses) return res.status(409).json({ error: 'Se alcanzó el límite del catálogo de demostración.' });
    let course;
    db.exec('BEGIN IMMEDIATE');
    try {
      const id = Number(db.prepare('SELECT COALESCE(MAX(id), 0) + 1 AS id FROM courses').get().id);
      const template = seed.practices[Math.floor(Math.random() * seed.practices.length)];
      course = { ...template, id, title: template.title + ' · práctica ' + (id - seed.courses.length) };
      insert.run(id, JSON.stringify(course), normalize(course.title + ' ' + course.category));
      db.exec('COMMIT');
    } catch (error) { db.exec('ROLLBACK'); throw error; }
    res.status(201).json(course);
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
