import '@angular/compiler';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createEnvironmentInjector } from '@angular/core';
import { CatalogService, CATALOG_STORAGE } from '../.test-build/shared/catalog.service.js';
const service = storage => new CatalogService(storage ?? null);
test('busca por título o categoría, ignorando acentos y mayúsculas', () => {
  const catalog = service();
  assert.equal(catalog.search('  ANGULAR  ').length, 3);
  assert.equal(catalog.search('navegacion')[0].id, 2);
  assert.equal(catalog.search('no-existe').length, 0);
  assert.equal(catalog.search().length, 6);
});
test('encuentra cursos y devuelve undefined para identificadores inválidos', () => {
  assert.equal(service().find(1).title, 'Angular desde cero');
  assert.equal(service().find(999), undefined);
});
test('comparte favoritos entre observadores y permite quitarlos', () => {
  const catalog = service(); const seen = [];
  const sub = catalog.favorites$.subscribe(ids => seen.push([...ids]));
  catalog.toggleFavorite(1); catalog.toggleFavorite(3); catalog.toggleFavorite(1);
  assert.deepEqual(seen, [[], [1], [1,3], [3]]);
  assert.deepEqual(catalog.favorites.map(c => c.id), [3]);
  sub.unsubscribe();
});
test('persiste y restaura favoritos; elimina duplicados y datos no válidos', () => {
  let saved = '[1,1,999,"2",null]';
  const storage = { read: () => saved, write: value => { saved = value; } };
  const catalog = service(storage);
  assert.deepEqual(catalog.favorites.map(c => c.id), [1]);
  catalog.toggleFavorite(2);
  assert.deepEqual(service(storage).favorites.map(c => c.id), [1,2]);
});
test('no agrega identificadores inexistentes', () => {
  const catalog = service(); catalog.toggleFavorite(-1);
  assert.deepEqual(catalog.favorites, []);
});
test('tolera almacenamiento corrupto o bloqueado', () => {
  assert.deepEqual(service({read: () => '{bad', write() {}}).favorites, []);
  const catalog = service({read() {throw Error('blocked');}, write() {throw Error('quota');}});
  catalog.toggleFavorite(1); assert.equal(catalog.isFavorite(1), true);
});
test('el inyector raíz reutiliza una instancia desde features hijas', () => {
  // El servicio se registra explícitamente en el entorno aislado de la prueba.
  const root = createEnvironmentInjector([CatalogService, {provide: CATALOG_STORAGE, useValue: null}]);
  const featureA = createEnvironmentInjector([], root);
  const featureB = createEnvironmentInjector([], root);
  assert.equal(featureA.get(CatalogService), featureB.get(CatalogService));
  featureA.get(CatalogService).toggleFavorite(5);
  assert.equal(featureB.get(CatalogService).isFavorite(5), true);
  featureA.destroy(); featureB.destroy(); root.destroy();
});
