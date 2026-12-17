import { Component } from '@angular/core';
import { SettingsService } from '@shared/settings.service';
@Component({ selector: 'app-settings', templateUrl: './settings.component.html' })
export class SettingsComponent {
  apiUrl: string;
  message = '';
  constructor(public readonly settings: SettingsService) { this.apiUrl = settings.apiBaseUrl; }
  saveUrl(): void { this.message = this.settings.saveApiUrl(this.apiUrl) ?? 'Dirección guardada. Vuelve al catálogo y pulsa Buscar.'; }
}
