import '@angular/compiler';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createEnvironmentInjector } from '@angular/core';
import { HttpClient, HttpBackend } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideStore, Store } from '@ngrx/store';
import { SettingsService, APP_SETTINGS, DEFAULT_API_URL, normalizeApiUrl } from '../.test-build/shared/settings.service.js';
import { CourseApiService } from '../.test-build/shared/course-api.service.js';
import { CatalogService } from '../.test-build/shared/catalog.service.js';
import { copyCourse } from '../.test-build/shared/course.validation.js';
import { readingReducer, readNow, removeReading, selectReadingCourses } from '../.test-build/shared/reading.store.js';
const memory = () => { const values = new Map(); return { get:key=>values.get(key)??null, set:(key,value)=>values.set(key,value) }; };
test('Settings persiste y restaura nombre y URL; descarta entradas inválidas', () => {
  const storage = memory();
  const settings = new SettingsService(storage, 'http://localhost:3000');
  assert.equal(settings.saveUsername('  Karla  '), null);
  assert.equal(settings.saveApiUrl('https://demo.ngrok-free.app/'), null);
  const restored = new SettingsService(storage, 'http://localhost:3000');
  assert.equal(restored.username, 'Karla');
  assert.equal(restored.apiBaseUrl, 'https://demo.ngrok-free.app');
  assert.ok(settings.saveUsername(' '));
  assert.ok(settings.saveUsername('x'.repeat(41)));
  for (const url of ['bad','javascript:alert(1)','https://demo.test/api/courses','https://demo.test?q=1','https://user:password@demo.test']) assert.equal(normalizeApiUrl(url), null);
});
test('Settings emite cambios de nombre reactivamente y no simula éxito si falla el almacenamiento', () => {
  const settings = new SettingsService(memory(), 'http://localhost:3000');
  const seen = []; const sub = settings.username$.subscribe(value=>seen.push(value));
  settings.saveUsername('Jesús'); assert.deepEqual(seen, ['Estudiante','Jesús']); sub.unsubscribe();
  const broken = new SettingsService({get(){throw Error('blocked')},set(){throw Error('quota')}},'http://localhost:3000');
  assert.ok(broken.saveUsername('Karla'));
  assert.equal(broken.username, 'Estudiante');
  assert.ok(broken.saveApiUrl('https://demo.ngrok-free.app'));
  assert.equal(broken.apiBaseUrl, 'http://localhost:3000');
});
// tsc no genera factories Angular AOT; la prueba aislada suministra la factory del servicio.
test('CourseApiService usa HttpClient, q codificado y la URL configurada; no filtra en el componente', () => {
  const storage = memory();
  const injector = createEnvironmentInjector([provideHttpClientTesting(), {provide:HttpClient,useFactory:backend=>new HttpClient(backend),deps:[HttpBackend]},
    SettingsService, {provide:CourseApiService,useFactory:(http,settings)=>new CourseApiService(http,settings),deps:[HttpClient,SettingsService]}, {provide:APP_SETTINGS,useValue:storage},{provide:DEFAULT_API_URL,useValue:'http://localhost:3000'}]);
  const http = injector.get(HttpTestingController), api = injector.get(CourseApiService), settings = injector.get(SettingsService);
  let result;
  api.search('  Angular & formularios  ').subscribe(value=>result=value);
  const request = http.expectOne(req=>req.url==='http://localhost:3000/api/courses');
  assert.equal(request.request.method, 'GET');
  assert.equal(request.request.params.get('q'), 'Angular & formularios');
  assert.equal(request.request.headers.get('ngrok-skip-browser-warning'), 'true');
  request.flush({items:[],total:0,page:1,pageSize:12,query:'Angular & formularios'}); assert.equal(result.total,0);
  settings.saveApiUrl('https://demo.ngrok-free.app');
  api.search('Angular').subscribe();
  http.expectOne(req=>req.url==='https://demo.ngrok-free.app/api/courses').flush({items:[],total:0,page:1,pageSize:12,query:'Angular'});
  http.verify();injector.destroy();
});
test('el servicio HTTP propaga errores y rechaza respuestas HTML o JSON sin formato de catálogo', () => {
  const injector=createEnvironmentInjector([provideHttpClientTesting(),{provide:HttpClient,useFactory:backend=>new HttpClient(backend),deps:[HttpBackend]},SettingsService,{provide:CourseApiService,useFactory:(http,settings)=>new CourseApiService(http,settings),deps:[HttpClient,SettingsService]},
    {provide:APP_SETTINGS,useValue:memory()},{provide:DEFAULT_API_URL,useValue:'http://localhost:3000'}]);
  const api=injector.get(CourseApiService), http=injector.get(HttpTestingController);
  const errors=[];
  api.search('').subscribe({error:error=>errors.push(error)});
  http.expectOne(req=>req.url.endsWith('/api/courses')).flush('<html>ngrok warning</html>');
  api.search('').subscribe({error:error=>errors.push(error)});
  http.expectOne(req=>req.url.endsWith('/api/courses')).flush({error:'failed'},{status:503,statusText:'Unavailable'});
  assert.equal(errors.length,2);http.verify();injector.destroy();
});
test('Store.select de NgRx reacciona al action Leer ahora, evita duplicados y permite quitar', () => {
  const injector=createEnvironmentInjector([provideStore({reading:readingReducer})]);
  const store=injector.get(Store);const seen=[];
  const sub=store.select(selectReadingCourses).subscribe(courses=>seen.push(courses.map(course=>course.id)));
  const catalog=new CatalogService(null);
  store.dispatch(readNow({course:copyCourse(catalog.find(1))}));
  store.dispatch(readNow({course:copyCourse(catalog.find(1))}));
  store.dispatch(readNow({course:copyCourse(catalog.find(2))}));
  store.dispatch(removeReading({id:1}));
  assert.deepEqual(seen,[[],[1],[1,2],[2]]);
  assert.equal(catalog.updateCategory(1,'NativeScript'),true);
  sub.unsubscribe();injector.destroy();
});
test('favoritos restaura snapshots de cursos de API y admite el formato anterior de IDs', () => {
  let saved='[1,2]';const storage={read:()=>saved,write:value=>{saved=value}};
  const catalog=new CatalogService(storage);
  const remote={...copyCourse(catalog.find(1)),id:77,title:'Curso recuperado de API'};
  catalog.cacheCourses([remote]);catalog.toggleFavorite(77);
  const restored=new CatalogService(storage);
  assert.deepEqual(restored.favorites.map(course=>course.id),[1,2,77]);
  assert.equal(restored.find(77).title,'Curso recuperado de API');
  assert.equal(JSON.parse(saved).version,2);
});

test('la URL de ngrok y del emulador se validan sin depender del objeto URL del navegador', () => {
  const original = globalThis.URL;
  try {
    globalThis.URL = undefined;
    assert.equal(normalizeApiUrl('https://aula-demo.ngrok-free.app/'), 'https://aula-demo.ngrok-free.app');
    assert.equal(normalizeApiUrl('http://10.0.2.2:3000'), 'http://10.0.2.2:3000');
    for (const value of ['https://bad..host','http://localhost:99999','http://999.0.0.1','https://demo.test/api']) assert.equal(normalizeApiUrl(value), null);
  } finally { globalThis.URL = original; }
});
