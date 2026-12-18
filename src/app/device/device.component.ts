import { Component } from '@angular/core';
import { Application, ImageSource, Utils, isAndroid } from '@nativescript/core';
import type { MapReadyEvent } from '@nativescript/google-maps';
import { FirebaseNotificationsService } from './firebase-notifications.service';
import { DeviceMediaService } from './device-media.service';
import { openDrawer } from '../cursos/drawer';
@Component({ selector: 'Device', templateUrl: './device.component.html' })
export class DeviceComponent {
  readonly onDrawerButtonTap = openDrawer;
  readonly lat = 19.3322;
  readonly lng = -99.1863;
  readonly mapsConfigured = this.hasMapsKey();
  text = 'Estoy aprendiendo desarrollo móvil con Aula Móvil. ¡Te invito a explorar sus cursos!';
  photo?: ImageSource;
  busy = false;
  activating = false;
  message = '';
  mapMessage = '';
  constructor(public readonly notifications: FirebaseNotificationsService, private readonly media: DeviceMediaService) {}
  async enable(): Promise<void> {
    this.activating = true;
    try { await this.notifications.enable(); } finally { this.activating = false; }
  }
  async copyToken(): Promise<void> {
    try { await Utils.copyToClipboard(this.notifications.token$.value); this.message = 'Token copiado. Úsalo únicamente en tu consola Firebase.'; }
    catch { this.message = 'No se pudo copiar el token.'; }
  }
  async capture(): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    try {
      const photo = await this.media.capture();
      if (photo) { this.photo = photo; this.message = 'Foto lista. Puedes compartirla o eliminar la vista previa.'; }
      else this.message = 'Captura cancelada.';
    } catch { this.message = 'No se tomó la fotografía. Si cancelaste, puedes intentarlo otra vez; si denegaste el permiso, habilita Cámara en los ajustes de Aula Móvil.'; }
    finally { this.busy = false; }
  }
  shareText(): void {
    if (!this.text.trim()) { this.message = 'Escribe un texto antes de compartir.'; return; }
    try { this.media.text(this.text.trim()); this.message = 'Elige una aplicación para compartir el texto.'; }
    catch { this.message = 'No se pudo abrir el menú de compartir.'; }
  }
  async shareCover(): Promise<void> {
    try { await this.media.cover(); this.message = 'Elige una aplicación para compartir la imagen de Aula Móvil.'; }
    catch { this.message = 'No se pudo compartir la imagen.'; }
  }
  sharePhoto(): void {
    if (!this.photo) return;
    try { this.media.image(this.photo); this.message = 'Elige una aplicación para compartir tu fotografía.'; }
    catch { this.message = 'No se pudo compartir la fotografía.'; }
  }
  clearPhoto(): void { this.photo = undefined; this.message = 'Vista previa eliminada.'; }
  onMapReady(value: unknown): void {
    const event = value as MapReadyEvent;
    try {
      event.map.addMarker({ position: { lat: this.lat, lng: this.lng }, title: 'Biblioteca Central · UNAM', snippet: 'Punto de estudio de demostración · Ciudad de México' });
      this.mapMessage = 'Marcador agregado. Tócalo para ver su nombre.';
    } catch { this.mapMessage = 'No se pudo agregar el marcador.'; }
  }
  private hasMapsKey(): boolean {
    if (!isAndroid) return false;
    try {
      const context = Application.android.context;
      const info = context.getPackageManager().getApplicationInfo(context.getPackageName(), 128);
      return Boolean(info.metaData?.getString('com.google.android.geo.API_KEY'));
    } catch { return false; }
  }
}
