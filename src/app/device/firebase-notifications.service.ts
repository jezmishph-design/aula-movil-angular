import { Injectable, NgZone } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { firebase } from '@nativescript/firebase-core';
import { AuthorizationStatus, RemoteMessage } from '@nativescript/firebase-messaging';
import { Toasty } from '@triniwiz/nativescript-toasty';
import { notificationText } from '@shared/notification-text';

export interface NotificationReceipt { text: string; receivedAt: string; source: string; }
@Injectable({ providedIn: 'root' })
export class FirebaseNotificationsService {
  readonly token$ = new BehaviorSubject('');
  readonly status$ = new BehaviorSubject('Pulsa Activar notificaciones para solicitar permiso y obtener el token FCM.');
  readonly messages$ = new BehaviorSubject<readonly NotificationReceipt[]>([]);
  private initialization?: Promise<boolean>;
  private listening = false;
  private enabling?: Promise<void>;
  constructor(private readonly zone: NgZone) {}
  /** Se invoca una sola vez al iniciar la app, también para recibir fuera de esta pantalla. */
  start(): Promise<boolean> {
    return this.initialization ??= this.initialize();
  }
  private async initialize(): Promise<boolean> {
    try {
      await firebase().initializeApp();
      const messaging = firebase().messaging();
      messaging.showNotificationsWhenInForeground = false;
      if (!this.listening) {
      messaging.onToken(token => this.zone.run(() => this.token$.next(token)));
      messaging.onMessage(message => this.receive(message, 'Primer plano'));
      messaging.onNotificationTap(message => this.receive(message, 'Notificación abierta'));
      this.listening = true;
      }
      const permission = await messaging.hasPermission();
      if (permission === AuthorizationStatus.AUTHORIZED || permission === AuthorizationStatus.PROVISIONAL) {
        await this.updateToken();
      }
      return true;
    } catch {
      this.zone.run(() => this.status$.next('Firebase no está disponible. Revisa tu google-services.json y la conexión; después vuelve a intentarlo.'));
      return false;
    }
  }
  enable(): Promise<void> {
    if (this.enabling) return this.enabling;
    this.enabling = this.activate().finally(() => { this.enabling = undefined; });
    return this.enabling;
  }
  private async activate(): Promise<void> {
    // Permitir reintentar tras un fallo de configuración o conexión sin duplicar listeners.
    if (!await this.start()) {
      this.initialization = undefined;
      return;
    }
    try {
      const messaging = firebase().messaging();
      const permission = await messaging.requestPermission({ ios: { alert: true, badge: true, sound: true } });
      if (permission !== AuthorizationStatus.AUTHORIZED && permission !== AuthorizationStatus.PROVISIONAL) {
        this.status$.next('Permiso denegado. Puedes habilitar las notificaciones en Ajustes de Android > Aplicaciones > Aula Móvil.');
        return;
      }
      await messaging.registerDeviceForRemoteMessages();
      await this.updateToken();
    } catch {
      this.status$.next('No se pudo registrar el dispositivo. Revisa Internet, los servicios de Google Play y tu configuración de Firebase.');
    }
  }
  private async updateToken(): Promise<void> {
    const token = await firebase().messaging().getToken();
    if (!token) throw new Error('Firebase no devolvió un token.');
    this.zone.run(() => {
      this.token$.next(token);
      this.status$.next('Token FCM real de esta instalación. Cópialo para enviar un mensaje de prueba desde tu consola Firebase.');
    });
  }
  private receive(message: RemoteMessage, source: string): void {
    this.zone.run(() => {
      const text = notificationText(message);
      this.messages$.next([{ text, source, receivedAt: new Date().toLocaleTimeString() }, ...this.messages$.value].slice(0, 10));
      new Toasty({ text }).show();
    });
  }
}
