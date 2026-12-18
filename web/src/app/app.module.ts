import { APP_INITIALIZER, NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule } from '@ngrx/store';
import { initializeReading, ReadingPersistenceService } from '@shared/reading-persistence.service';
import { readingReducer } from '@shared/reading.store';
import { API_CONFIG } from '@shared/api.config';
import { APP_SETTINGS, DEFAULT_API_URL, KeyValueStorage } from '@shared/settings.service';
import { DeviceInfoComponent } from './device-info.component';
import { HomeComponent } from './home/home.component';
import { SettingsComponent } from './settings/settings.component';
import { ProfileComponent } from './settings/profile.component';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule, Routes } from '@angular/router';
import { CATALOG_STORAGE } from '@shared/catalog.service';
import { CatalogStorage } from '@shared/course.model';
import { AppComponent } from './app.component';
const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', component: HomeComponent },
  { path: 'device', component: DeviceInfoComponent },
  { path: 'settings/perfil', component: ProfileComponent },
  { path: 'settings', component: SettingsComponent },
  { path: 'cursos', loadChildren: () => import('./cursos/cursos.module').then(m => m.CursosModule) },
  { path: '**', redirectTo: 'home' }
];
export function webStorageFactory(): CatalogStorage {
  return {
    read: () => localStorage.getItem('aula-favorites'),
    write: value => localStorage.setItem('aula-favorites', value)
  };
}
export function webSettingsFactory(): KeyValueStorage {
  return { get: key => localStorage.getItem(key), set: (key, value) => localStorage.setItem(key, value) };
}
@NgModule({
  imports: [BrowserModule, FormsModule, HttpClientModule, StoreModule.forRoot({ reading: readingReducer }), RouterModule.forRoot(routes, { anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' })],
  declarations: [AppComponent, DeviceInfoComponent, HomeComponent, SettingsComponent, ProfileComponent], bootstrap: [AppComponent],
  providers: [{ provide: APP_INITIALIZER, useFactory: initializeReading, deps: [ReadingPersistenceService], multi: true },
    { provide: CATALOG_STORAGE, useFactory: webStorageFactory },
    { provide: APP_SETTINGS, useFactory: webSettingsFactory },
    { provide: DEFAULT_API_URL, useValue: API_CONFIG.webBaseUrl }]
})
export class AppModule {}
