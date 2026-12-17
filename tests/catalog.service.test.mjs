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
  const result = catalog.toggleFavorite(1); assert.equal(result.ok, false); assert.equal(catalog.isFavorite(1), false);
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

test('actualizar agrega talleres con identificadores únicos y conserva el catálogo original', () => {
  const catalog = service();
  for (let i = 0; i < 12; i++) {
    const added = catalog.addRandomCourse();
    assert.equal(catalog.find(added.id), added);
    assert.ok(added.lessons.length > 0);
    assert.ok(catalog.search(added.title).some(course => course.id === added.id));
  }
  assert.equal(catalog.courses.length, 18);
  assert.equal(new Set(catalog.courses.map(course => course.id)).size, 18);
  assert.equal(catalog.find(1).title, 'Angular desde cero');
  assert.equal(service().courses.length, 6);
});
test('la categoría elegida cambia el objeto, la búsqueda y los favoritos sin afectar otras instancias', () => {
  const catalog = service();
  const detail = catalog.find(1);
  catalog.toggleFavorite(1);
  assert.equal(catalog.updateCategory(1, 'Desarrollo móvil'), true);
  assert.equal(detail.category, 'Desarrollo móvil');
  assert.equal(catalog.favorites[0].category, 'Desarrollo móvil');
  assert.ok(catalog.search('desarrollo movil').some(course => course.id === 1));
  assert.equal(service().find(1).category, 'Angular');
  assert.equal(catalog.updateCategory(1, 'Cancelar'), false);
  assert.equal(catalog.updateCategory(999, 'Angular'), false);
});
test('las notas quedan asociadas a cada curso y rechazan valores inválidos', () => {
  const catalog = service();
  assert.equal(catalog.saveNote(1, '  Aplicar directivas  '), true);
  assert.equal(catalog.noteFor(1), 'Aplicar directivas');
  assert.equal(catalog.noteFor(2), '');
  for (const value of ['', '     ', 'abcd', 'a'.repeat(161)]) {
    assert.equal(catalog.saveNote(1, value), false);
    assert.equal(catalog.noteFor(1), 'Aplicar directivas');
  }
  assert.equal(catalog.saveNote(999, 'Nota válida'), false);
});

test('la directiva Angular cambia la validez del formulario en los límites de longitud', async () => {
  const { FormControl, Validators } = await import('@angular/forms');
  const { LearningNoteDirective } = await import('../.test-build/shared/learning-note.directive.js');
  const directive = new LearningNoteDirective();
  const control = new FormControl('', [Validators.required, value => directive.validate(value)]);
  for (const value of ['', '    ', 'abcd', 'a'.repeat(161)]) {
    control.setValue(value);
    assert.equal(control.valid, false, 'Debe rechazar ' + JSON.stringify(value));
  }
  for (const value of ['abcde', '  abcde  ', 'a'.repeat(160), 'Explicar cómo funciona ngModel']) {
    control.setValue(value);
    assert.equal(control.valid, true);
  }
});
