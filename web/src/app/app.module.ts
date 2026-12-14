import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule, Routes } from '@angular/router';
import { CATALOG_STORAGE } from '@shared/catalog.service';
import { CatalogStorage } from '@shared/course.model';
import { AppComponent } from './app.component';
const routes: Routes = [
  { path: '', redirectTo: 'cursos', pathMatch: 'full' },
  { path: 'cursos', loadChildren: () => import('./cursos/cursos.module').then(m => m.CursosModule) },
  { path: '**', redirectTo: 'cursos' }
];
export function webStorageFactory(): CatalogStorage {
  return {
    read: () => localStorage.getItem('aula-favorites'),
    write: value => localStorage.setItem('aula-favorites', value)
  };
}
@NgModule({
  imports: [BrowserModule, RouterModule.forRoot(routes, { anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' })],
  declarations: [AppComponent], bootstrap: [AppComponent],
  providers: [{ provide: CATALOG_STORAGE, useFactory: webStorageFactory }]
})
export class AppModule {}
