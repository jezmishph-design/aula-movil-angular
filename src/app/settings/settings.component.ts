import { Component, OnDestroy } from '@angular/core';
import { finalize, Subscription } from 'rxjs';
import { normalizeApiUrl, SettingsService } from '@shared/settings.service';
import { CourseApiService } from '@shared/course-api.service';
import { apiErrorMessage } from '@shared/api-error';
import { RouterExtensions } from '@nativescript/angular';
import { openDrawer } from '../cursos/drawer';
@Component({ selector: 'Settings', templateUrl: './settings.component.html' })
export class SettingsComponent implements OnDestroy {
  apiUrl: string;
  token: string;
  message = '';
  connectionMessage = '';
  testing = false;
  private probe?: Subscription;
  readonly onDrawerButtonTap = openDrawer;
  constructor(public readonly settings: SettingsService, private readonly api: CourseApiService, private readonly router: RouterExtensions) {
    this.apiUrl = settings.apiBaseUrl;
    this.token = settings.writeToken;
  }
  edit(): void { void this.router.navigate(['/settings/perfil']); }
  resetTest(): void { this.probe?.unsubscribe(); this.testing = false; this.connectionMessage = ''; }
  testConnection(): void {
    this.resetTest();
    const url = normalizeApiUrl(this.apiUrl);
    if (!url) { this.connectionMessage = 'Escribe una dirección HTTP o HTTPS válida antes de probar.'; return; }
    this.testing = true;
    this.connectionMessage = 'Probando conexión…';
    this.probe = this.api.health(url).pipe(finalize(() => { this.testing = false; })).subscribe({
      next: () => { this.connectionMessage = 'Conexión correcta: API y SQLite disponibles en ' + url; },
      error: error => { this.connectionMessage = apiErrorMessage(error); }
    });
  }
  saveUrl(): void {
    const error = this.settings.saveApiUrl(this.apiUrl);
    this.message = error ?? 'Dirección guardada. Vuelve al catálogo y pulsa Buscar.';
    if (!error) this.token = this.settings.writeToken;
  }
  saveToken(): void {
    if (normalizeApiUrl(this.apiUrl) !== this.settings.apiBaseUrl) { this.message = 'Primero guarda la dirección antes de asociar una clave.'; return; }
    this.message = this.settings.saveWriteToken(this.token) ?? 'Clave guardada para esta dirección del catálogo.';
  }
  ngOnDestroy(): void { this.probe?.unsubscribe(); }
}
