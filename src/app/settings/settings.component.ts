import { Component } from '@angular/core';
import { RouterExtensions } from '@nativescript/angular';
import { SettingsService } from '@shared/settings.service';
import { openDrawer } from '../cursos/drawer';
@Component({ selector: 'Settings', templateUrl: './settings.component.html' })
export class SettingsComponent {
  apiUrl: string;
  message = '';
  readonly onDrawerButtonTap = openDrawer;
  constructor(public readonly settings: SettingsService, private readonly router: RouterExtensions) { this.apiUrl = settings.apiBaseUrl; }
  edit(): void { void this.router.navigate(['/settings/perfil']); }
  saveUrl(): void { this.message = this.settings.saveApiUrl(this.apiUrl) ?? 'Dirección guardada. Vuelve al catálogo y pulsa Buscar.'; }
}
