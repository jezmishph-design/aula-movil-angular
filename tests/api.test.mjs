import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from '../server/app.mjs';
async function start(t, databasePath = ':memory:', options = {}) {
  const api = createApp({ databasePath, writeToken: '', ...options });
  const server = api.app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  let closed = false;
  const close = async () => { if (!closed) { closed = true; await new Promise(resolve => server.close(resolve)); api.close(); } };
  t.after(close);
  return { base: `http://127.0.0.1:${server.address().port}`, close };
}
test('Express GET filtra en SQLite por querystring, ignorando mayúsculas y acentos', async t => {
  const { base } = await start(t);
  const all = await (await fetch(base + '/api/courses')).json();
  assert.equal(all.total, 6);
  const angular = await (await fetch(base + '/api/courses?q=%20ANGULAR%20')).json();
  assert.equal(angular.total, 3);
  assert.equal(angular.query, 'ANGULAR');
  const accent = await (await fetch(base + '/api/courses?q=navegacion')).json();
  assert.equal(accent.items[0].id, 2);
  const missing = await (await fetch(base + '/api/courses?q=sin-coincidencias')).json();
  assert.deepEqual(missing.items, []);
});
test('la API valida q, usa parámetros SQL y responde por identificador', async t => {
  const { base } = await start(t);
  assert.equal((await fetch(base + '/api/courses?q=a&q=b')).status, 400);
  assert.equal((await fetch(base + '/api/courses?q=' + 'a'.repeat(101))).status, 400);
  const injection = await (await fetch(base + '/api/courses?q=' + encodeURIComponent("' OR 1=1 --"))).json();
  assert.equal(injection.total, 0);
  assert.equal((await fetch(base + '/api/courses/999')).status, 404);
  assert.equal((await fetch(base + '/api/courses/bad')).status, 400);
  assert.equal((await (await fetch(base + '/api/courses/1')).json()).title, 'Angular desde cero');
});
test('POST de talleres escribe SQLite y mantiene IDs únicos', async t => {
  const { base } = await start(t);
  const responses = await Promise.all([fetch(base + '/api/courses/practice', {method:'POST'}), fetch(base + '/api/courses/practice', {method:'POST'})]);
  assert.ok(responses.every(response => response.status === 201));
  const courses = await Promise.all(responses.map(response => response.json()));
  assert.equal(new Set(courses.map(course => course.id)).size, 2);
  assert.ok(courses.every(course => course.lessons.length > 0));
  const found = await (await fetch(base + '/api/courses?q=' + encodeURIComponent(courses[0].title))).json();
  assert.equal(found.items[0].id, courses[0].id);
});
test('SQLite conserva talleres e historial después de cerrar y reabrir el servidor', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'aula-api-'));
  const path = join(dir, 'catalog.sqlite');
  const first = await start(t, path);
  const course = await (await fetch(first.base + '/api/courses/practice', {method:'POST'})).json();
  await fetch(first.base + '/api/courses?q=Angular');
  await first.close();
  const second = await start(t, path);
  t.after(() => rm(dir, { recursive: true, force: true }));
  const restored = await (await fetch(second.base + '/api/courses/' + course.id)).json();
  assert.equal(restored.title, course.title);
  const stats = await (await fetch(second.base + '/api/stats')).json();
  assert.equal(stats.courses, 7);
  assert.equal(stats.searches, 1);
});
test('CORS permite web local y el encabezado de ngrok, y health devuelve JSON', async t => {
  const { base } = await start(t);
  const response = await fetch(base + '/api/courses', {method:'OPTIONS',headers:{Origin:'http://localhost:4200','Access-Control-Request-Method':'GET','Access-Control-Request-Headers':'ngrok-skip-browser-warning'}});
  assert.equal(response.status, 204);
  assert.equal(response.headers.get('access-control-allow-origin'), 'http://localhost:4200');
  assert.match(response.headers.get('access-control-allow-headers'), /ngrok-skip-browser-warning/);
  assert.deepEqual(await (await fetch(base + '/api/health')).json(), {ok:true,database:'SQLite'});
});

test('GET pagina sin duplicados y solo transfiere resúmenes; el detalle conserva lecciones', async t=>{
 const {base}=await start(t);
 const first=await(await fetch(base+'/api/courses?page=1&pageSize=2')).json();
 const second=await(await fetch(base+'/api/courses?page=2&pageSize=2')).json();
 assert.equal(first.total,6);assert.equal(first.items.length,2);assert.equal(first.page,1);
 assert.equal(new Set([...first.items,...second.items].map(course=>course.id)).size,4);
 assert.equal(first.items[0].lessons,undefined);assert.equal(first.items[0].lessonCount,3);
 assert.equal((await(await fetch(base+'/api/courses/'+first.items[0].id)).json()).lessons.length,3);
 for(const suffix of ['page=0','pageSize=51','page=a','page=1&page=2']) assert.equal((await fetch(base+'/api/courses?'+suffix)).status,400);
});
test('crear talleres por un proxy requiere clave; la búsqueda sigue pública',async t=>{
 const key='clave-de-demostracion-para-pruebas';const secure=await start(t,':memory:',{writeToken:key});
 assert.equal((await fetch(secure.base+'/api/courses')).status,200);
 assert.equal((await fetch(secure.base+'/api/courses/practice',{method:'POST'})).status,401);
 assert.equal((await fetch(secure.base+'/api/courses/practice',{method:'POST',headers:{Authorization:'Bearer incorrecta'}})).status,401);
 assert.equal((await fetch(secure.base+'/api/courses/practice',{method:'POST',headers:{Authorization:'Bearer '+key,'X-Forwarded-For':'198.51.100.8'}})).status,201);
 const local=await start(t);
 assert.equal((await fetch(local.base+'/api/courses/practice',{method:'POST',headers:{'X-Forwarded-For':'198.51.100.8'}})).status,403);
 assert.equal((await fetch(local.base+'/api/courses/practice',{method:'POST',headers:{Origin:'https://sitio-no-autorizado.example'}})).status,403);
 const disabled=await start(t,':memory:',{allowLocalWrites:false});
 assert.equal((await fetch(disabled.base+'/api/courses/practice',{method:'POST'})).status,403);
});
test('los límites de lectura y escritura responden 429 y se restablecen al vencer la ventana',async t=>{
 let now=1000;const reader=await start(t,':memory:',{readLimit:2,clock:()=>now});
 assert.equal((await fetch(reader.base+'/api/health')).status,200);assert.equal((await fetch(reader.base+'/api/health')).status,200);
 const limited=await fetch(reader.base+'/api/health');assert.equal(limited.status,429);assert.ok(Number(limited.headers.get('Retry-After'))>0);
 now+=61000;assert.equal((await fetch(reader.base+'/api/health')).status,200);
 const writer=await start(t,':memory:',{writeLimit:1});
 assert.equal((await fetch(writer.base+'/api/courses/practice',{method:'POST'})).status,201);
 assert.equal((await fetch(writer.base+'/api/courses/practice',{method:'POST'})).status,429);
});
test('la base limita el tamaño del catálogo y retiene solo el historial reciente',async t=>{
 const {base}=await start(t,':memory:',{maxCourses:6,historyLimit:2});
 assert.equal((await fetch(base+'/api/courses/practice',{method:'POST'})).status,409);
 for(const q of ['Angular','TypeScript','NativeScript'])await fetch(base+'/api/courses?q='+q);
 const stats=await(await fetch(base+'/api/stats')).json();assert.equal(stats.courses,6);assert.equal(stats.searches,2);
});
