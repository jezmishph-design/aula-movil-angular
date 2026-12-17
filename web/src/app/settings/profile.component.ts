import { Component } from '@angular/core';
import { SettingsService } from '@shared/settings.service';
@Component({ selector: 'app-profile', templateUrl: './profile.component.html' })
export class ProfileComponent {
  username: string;
  message = '';
  constructor(private readonly settings: SettingsService) { this.username = settings.username; }
  save(): void { this.message = this.settings.saveUsername(this.username) ?? 'Nombre guardado. Se conservará al cerrar el navegador.'; }
}
