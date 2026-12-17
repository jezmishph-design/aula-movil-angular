import '@angular/compiler';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createEnvironmentInjector } from '@angular/core';
import { HttpClient, HttpBackend, HttpErrorResponse } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideStore, Store } from '@ngrx/store';
import { firstValueFrom, of, Subject, throwError } from 'rxjs';
import { CatalogService } from '../.test-build/shared/catalog.service.js';
import { CourseApiService } from '../.test-build/shared/course-api.service.js';
import { CourseDetailsService } from '../.test-build/shared/course-details.service.js';
import { FavoriteCommandsService } from '../.test-build/shared/favorite-commands.service.js';
import { SettingsService } from '../.test-build/shared/settings.service.js';
import { ReadingPersistenceService } from '../.test-build/shared/reading-persistence.service.js';
import { readNow, readingReducer, removeReading, selectReadingEntries, setReadingStatus } from '../.test-build/shared/reading.store.js';
import { apiErrorMessage } from '../.test-build/shared/api-error.js';
import { copyCourse } from '../.test-build/shared/course.validation.js';
const memory=()=>{const data=new Map();return{get:key=>data.get(key)??null,set:(key,value)=>data.set(key,value)}};
const source=()=>new CatalogService(null).find(1);
test('un fallo de almacenamiento no cambia el favorito ni confirma un guardado inexistente; reintentar funciona',()=>{
 let blocked=true,saved='[]';const catalog=new CatalogService({read:()=>saved,write:value=>{if(blocked)throw Error('quota');saved=value}});
 const seen=[];catalog.favorites$.subscribe(ids=>seen.push([...ids]));
 const failed=catalog.toggleFavorite(1);assert.equal(failed.ok,false);assert.equal(catalog.isFavorite(1),false);assert.deepEqual(seen,[[]]);
 blocked=false;const result=catalog.toggleFavorite(1);assert.equal(result.ok,true);assert.equal(result.persisted,true);
 assert.equal(new CatalogService({read:()=>saved,write(){}}).isFavorite(1),true);
});
test('las notas se restauran después de reiniciar y un error de escritura conserva la nota anterior',()=>{
 const storage=memory();const catalog=new CatalogService(null,storage);
 assert.equal(catalog.saveNote(1,'Poner en práctica formularios'),true);
 const restored=new CatalogService(null,storage);assert.equal(restored.noteFor(1),'Poner en práctica formularios');
 storage.set=()=>{throw Error('quota')};assert.equal(restored.saveNote(1,'Otra nota válida'),false);
 assert.equal(restored.noteFor(1),'Poner en práctica formularios');
});
test('el detalle consulta la API aunque el ID no exista en memoria y conserva una copia identificada para desconexión',async()=>{
 const catalog=new CatalogService(null),course={...copyCourse(source()),id:77,title:'Taller remoto'};
 const called=[];let offline=false;
 const api={detail:id=>{called.push(id);return offline?throwError(()=>new HttpErrorResponse({status:0})):of(course)}};
 const details=new CourseDetailsService(api,catalog);
 const first=await firstValueFrom(details.load(77));assert.equal(first.course.title,'Taller remoto');assert.equal(first.offline,false);
 offline=true;const cached=await firstValueFrom(details.load(77));assert.equal(cached.offline,true);assert.match(cached.error,/copia guardada/);assert.deepEqual(called,[77,77]);
});
test('un 404 no se oculta con caché y un curso local sin copia remota no se presenta como resultado de API',async()=>{
 const catalog=new CatalogService(null);catalog.cacheCourses([source()]);
 const missing=new CourseDetailsService({detail:()=>throwError(()=>new HttpErrorResponse({status:404}))},catalog);
 assert.equal((await firstValueFrom(missing.load(1))).course,undefined);
 const offline=new CourseDetailsService({detail:()=>throwError(()=>new HttpErrorResponse({status:0}))},new CatalogService(null));
 assert.equal((await firstValueFrom(offline.load(1))).course,undefined);
 assert.equal((await firstValueFrom(offline.load(-1))).course,undefined);
});
test('agregar un favorito desde un resumen recupera el contenido completo una sola vez ante taps concurrentes',async()=>{
 let writes=0,calls=0;const catalog=new CatalogService({read:()=>null,write(){writes++}}),response=new Subject();
 const commands=new FavoriteCommandsService(catalog,{detail:()=>{calls++;return response}});
 const one=firstValueFrom(commands.toggle(77)),two=firstValueFrom(commands.toggle(77));
 response.next({...copyCourse(source()),id:77});response.complete();
 assert.ok((await one).ok);assert.ok((await two).ok);assert.equal(calls,1);assert.equal(writes,1);assert.equal(catalog.favorites[0].lessons.length,3);
});
test('el fallo HTTP al agregar un favorito devuelve un error sin alterar su estado',async()=>{
 const catalog=new CatalogService(null);const commands=new FavoriteCommandsService(catalog,{detail:()=>throwError(()=>new HttpErrorResponse({status:404}))});
 const result=await firstValueFrom(commands.toggle(77));assert.equal(result.ok,false);assert.equal(catalog.isFavorite(77),false);assert.match(result.message,/no existe/);
});
test('el servicio HTTP distingue detalle y resúmenes, prueba otra URL sin guardarla y limita la clave a POST en su origen',()=>{
 const settings=new SettingsService(memory(),'http://localhost:3000');settings.saveWriteToken('clave-demo-larga-para-pruebas');
 const injector=createEnvironmentInjector([provideHttpClientTesting()]);const http=injector.get(HttpTestingController);
 const api=new CourseApiService(new HttpClient(injector.get(HttpBackend)),settings);
 api.health('https://api-demo.ngrok-free.app').subscribe();
 const probe=http.expectOne('https://api-demo.ngrok-free.app/api/health');assert.equal(probe.request.headers.has('Authorization'),false);probe.flush({ok:true,database:'SQLite'});
 assert.equal(settings.apiBaseUrl,'http://localhost:3000');
 api.detail(1).subscribe();const detail=http.expectOne('http://localhost:3000/api/courses/1');assert.equal(detail.request.headers.has('Authorization'),false);detail.flush(source());
 api.addPractice().subscribe();const post=http.expectOne('http://localhost:3000/api/courses/practice');assert.match(post.request.headers.get('Authorization'),/^Bearer /);post.flush({...source(),id:7});
 settings.saveApiUrl('https://otra-api.ngrok-free.app');assert.equal(settings.writeToken,'');
 api.addPractice().subscribe();const other=http.expectOne('https://otra-api.ngrok-free.app/api/courses/practice');assert.equal(other.request.headers.has('Authorization'),false);other.flush({...source(),id:8});
 http.verify();injector.destroy();
});
test('Redux conserva estados de lectura después de reiniciar sin E/S en el reducer',()=>{
 const storage=memory();const make=()=>createEnvironmentInjector([provideStore({reading:readingReducer})]);
 const first=make(),store=first.get(Store);const service=new ReadingPersistenceService(store,storage);service.start();
 store.dispatch(readNow({course:copyCourse(source())}));store.dispatch(setReadingStatus({id:1,status:'reading'}));store.dispatch(setReadingStatus({id:1,status:'finished'}));
 const original=JSON.parse(storage.get('aula-reading-v1'));assert.equal(original.entries[0].status,'finished');
 service.ngOnDestroy();first.destroy();
 const second=make(),catalog=new CatalogService(null);const restored=new ReadingPersistenceService(second.get(Store),storage,catalog);restored.start();
 let state;second.get(Store).select(selectReadingEntries).subscribe(value=>state=value);
 assert.equal(state[0].status,'finished');assert.equal(catalog.hasCached(1),true);
 second.get(Store).dispatch(readNow({course:copyCourse(source())}));assert.equal(state.length,1);
 second.get(Store).dispatch(removeReading({id:1}));assert.equal(JSON.parse(storage.get('aula-reading-v1')).entries.length,0);
 restored.ngOnDestroy();second.destroy();
});
test('persistencia Redux informa fallos y permite reintentar sin perder cambios de sesión',()=>{
 const storage=memory();const goodSet=storage.set;let blocked=true;storage.set=(key,value)=>{if(blocked)throw Error('quota');goodSet(key,value)};
 const injector=createEnvironmentInjector([provideStore({reading:readingReducer})]),store=injector.get(Store),service=new ReadingPersistenceService(store,storage);
 const warnings=[];service.warning$.subscribe(value=>warnings.push(value));service.start();store.dispatch(readNow({course:copyCourse(source())}));
 assert.match(warnings.at(-1),/no se pudo guardar/);assert.equal(storage.get('aula-reading-v1'),null);
 blocked=false;assert.equal(service.retry(),true);assert.equal(warnings.at(-1),'');assert.equal(JSON.parse(storage.get('aula-reading-v1')).entries.length,1);
 service.ngOnDestroy();injector.destroy();
});
test('lecturas corruptas o repetidas se filtran al restaurar',()=>{
 const storage=memory();storage.set('aula-reading-v1',JSON.stringify({version:1,entries:[{course:source(),status:'pending'},{course:source(),status:'finished'},{course:{id:99},status:'pending'}]}));
 const injector=createEnvironmentInjector([provideStore({reading:readingReducer})]),store=injector.get(Store),service=new ReadingPersistenceService(store,storage);service.start();
 let state;store.select(selectReadingEntries).subscribe(value=>state=value);assert.equal(state.length,1);assert.equal(state[0].status,'finished');
 service.ngOnDestroy();injector.destroy();
});
test('los mensajes distinguen ausencia de curso, límites, credenciales y servidor',()=>{
 for(const [status,pattern] of [[404,/no existe/],[429,/demasiadas solicitudes/],[401,/clave válida/],[503,/servidor/],[0,/conectar/]]) assert.match(apiErrorMessage(new HttpErrorResponse({status})),pattern);
});

test('la clave no se envía en claro a servidores HTTP externos y una respuesta HTML 200 tiene mensaje específico',()=>{
 const settings=new SettingsService(memory(),'http://localhost:3000');settings.saveApiUrl('http://api.example.test');settings.saveWriteToken('clave-demo-larga-para-pruebas');
 let message='';const api=new CourseApiService({post(){throw Error('No debe enviarse')}},settings);
 api.addPractice().subscribe({error:error=>{message=apiErrorMessage(error)}});assert.match(message,/HTTPS/);
 assert.match(apiErrorMessage(new HttpErrorResponse({status:200,error:'HTML'})),/respuesta inválida/);
});
test('una restauración Redux dañada se informa y no se sobrescribe automáticamente',()=>{
 const storage=memory();storage.set('aula-reading-v1','{bad');const injector=createEnvironmentInjector([provideStore({reading:readingReducer})]);
 const service=new ReadingPersistenceService(injector.get(Store),storage);let warning='';service.warning$.subscribe(value=>{warning=value});service.start();
 assert.match(warning,/no se pudieron recuperar/i);assert.equal(storage.get('aula-reading-v1'),'{bad');service.ngOnDestroy();injector.destroy();
});
