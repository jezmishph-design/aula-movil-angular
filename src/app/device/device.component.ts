import { Component, OnDestroy } from '@angular/core';
import { ImageSource, Utils } from '@nativescript/core';
import type { MapReadyEvent } from '@nativescript/google-maps';
import { mediaErrorMessage } from '@shared/device/media.controller';
import type { CapturedPhoto } from '@shared/device/media.controller';
import { FirebaseNotificationsService } from './firebase-notifications.service';
import { DeviceMediaService } from './device-media.service';
import { nativeMetadata, nativeSmokeMode } from './native-environment';
import { openDrawer } from '../cursos/drawer';
@Component({ selector: 'Device', templateUrl: './device.component.html', styleUrls: ['./device.component.css'] })
export class DeviceComponent implements OnDestroy {
  readonly onDrawerButtonTap = openDrawer;
  readonly lat = 19.3322;
  readonly lng = -99.1863;
  readonly mapsConfigured = Boolean(nativeMetadata('com.google.android.geo.API_KEY')) && !nativeSmokeMode();
  text = 'Estoy aprendiendo desarrollo móvil con Aula Móvil. ¡Te invito a explorar sus cursos!';
  photo?: CapturedPhoto<ImageSource>;
  capturing = false;
  sharing = false;
  showToken = false;
  copyMessage = '';
  shareMessage = '';
  cameraMessage = '';
  mapMessage = '';
  private disposed = false;
  constructor(public readonly notifications: FirebaseNotificationsService, private readonly media: DeviceMediaService) {}
  enable(): void { void this.notifications.enable(); }
  async copyToken(): Promise<void> {
    if (!this.notifications.token) return;
    try { await Utils.copyToClipboard(this.notifications.token); this.copyMessage = 'Token copiado para tu consola Firebase.'; }
    catch { this.copyMessage = 'No se pudo copiar. Puedes mostrar y seleccionar el token.'; }
  }
  async capture(): Promise<void> {
    if (this.capturing || this.sharing) return;
    this.capturing = true;
    this.cameraMessage = '';
    try {
      const next = await this.media.capture();
      if (this.disposed) { if (next) this.media.retire(next); return; }
      if (next) {
        if (this.photo) this.media.retire(this.photo);
        this.photo = next;
        this.cameraMessage = 'Fotografía lista para compartir.';
      } else this.cameraMessage = 'Captura cancelada. Puedes volver a intentarlo.';
    } catch (error) { this.cameraMessage = mediaErrorMessage(error); }
    finally { this.capturing = false; }
  }
  private async share(operation: () => Promise<void>, section: 'camera' | 'text'): Promise<void> {
    if (this.sharing || this.capturing) return;
    this.sharing = true;
    try {
      await operation();
      const message = 'Elige una aplicación en el menú de compartir.';
      if (section === 'camera') this.cameraMessage = message; else this.shareMessage = message;
    } catch (error) {
      if (section === 'camera') this.cameraMessage = mediaErrorMessage(error); else this.shareMessage = mediaErrorMessage(error);
    } finally { this.sharing = false; }
  }
  shareText(): void { void this.share(() => this.media.text(this.text), 'text'); }
  shareCover(): void { void this.share(() => this.media.cover(), 'text'); }
  sharePhoto(): void { const photo = this.photo; if (photo) void this.share(() => this.media.photo(photo), 'camera'); }
  clearPhoto(): void {
    if (this.sharing || this.capturing) return;
    if (this.photo) this.media.retire(this.photo);
    this.photo = undefined;
    this.cameraMessage = 'Vista previa eliminada. Los temporales propios se limpian después de su plazo de conservación.';
  }
  onMapReady(value: unknown): void {
    const event = value as MapReadyEvent;
    try {
      event.map.addMarker({ position: { lat: this.lat, lng: this.lng }, title: 'Biblioteca Central · UNAM', snippet: 'Punto de estudio de demostración · Ciudad de México' });
      this.mapMessage = 'Toca el marcador para conocer el lugar.';
    } catch { this.mapMessage = 'No se pudo agregar el marcador. Vuelve a abrir esta sección.'; }
  }
  ngOnDestroy(): void { this.disposed = true; if (this.photo) this.media.retire(this.photo); this.photo = undefined; }
}
