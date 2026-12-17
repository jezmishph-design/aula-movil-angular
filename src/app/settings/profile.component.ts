import { Component } from '@angular/core';
import { RouterExtensions } from '@nativescript/angular';
import { SettingsService } from '@shared/settings.service';
@Component({ selector: 'ns-profile', templateUrl: './profile.component.html' })
export class ProfileComponent {
  username: string;
  message = '';
  constructor(private readonly settings: SettingsService, private readonly router: RouterExtensions) { this.username = settings.username; }
  save(): void { this.message = this.settings.saveUsername(this.username) ?? 'Nombre guardado. Se conservará al cerrar la aplicación.'; }
  back(): void { void this.router.navigate(['/settings']); }
}
