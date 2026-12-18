import { Injectable, NgZone, OnDestroy } from '@angular/core';
import { firebase } from '@nativescript/firebase-core';
import { AuthorizationStatus, Messaging } from '@nativescript/firebase-messaging';
import { Toasty } from '@triniwiz/nativescript-toasty';
import { NotificationsController } from '@shared/device/notifications.controller';
import type { PushListeners, PushPermission, PushPort } from '@shared/device/notifications.controller';
import { nativeSmokeMode } from './native-environment';
function permission(status: AuthorizationStatus): PushPermission {
  if ([AuthorizationStatus.AUTHORIZED, AuthorizationStatus.PROVISIONAL, AuthorizationStatus.EPHEMERAL].includes(status)) return 'granted';
  return status === AuthorizationStatus.DENIED ? 'denied' : 'prompt';
}
class FirebasePushPort implements PushPort {
  private get messaging(): Messaging { return firebase().messaging(); }
  async initialize(): Promise<void> {
    if (nativeSmokeMode()) throw new Error('La APK de smoke no tiene una cuenta Firebase.');
    await firebase().initializeApp();
  }
  async permission(): Promise<PushPermission> { return permission(await this.messaging.hasPermission()); }
  async requestPermission(): Promise<PushPermission> {
    return permission(await this.messaging.requestPermission({ ios: { alert: true, badge: true, sound: true } }));
  }
  register(): Promise<void> { return this.messaging.registerDeviceForRemoteMessages(); }
  token(): Promise<string | null> { return this.messaging.getToken(); }
  listen(listeners: PushListeners): () => void {
    const messaging = this.messaging;
    messaging.showNotificationsWhenInForeground = false;
    messaging.onToken(listeners.token);
    messaging.onMessage(listeners.message);
    messaging.onNotificationTap(listeners.opened);
    return () => {
      // El SDK acepta null para eliminar los listeners, aunque sus tipos declaran solo callbacks.
      messaging.onToken(null as unknown as (token: string) => void);
      messaging.onMessage(null as unknown as PushListeners['message']);
      messaging.onNotificationTap(null as unknown as PushListeners['opened']);
    };
  }
}
@Injectable({ providedIn: 'root' })
export class FirebaseNotificationsService implements OnDestroy {
  private readonly controller: NotificationsController;
  readonly state$;
  readonly messages$;
  constructor(zone: NgZone) {
    this.controller = new NotificationsController(new FirebasePushPort(), {
      run: callback => zone.run(callback), toast: text => new Toasty({ text }).show(), now: () => new Date()
    });
    this.state$ = this.controller.state$;
    this.messages$ = this.controller.messages$;
  }
  get token(): string { return this.controller.current.token; }
  start(): Promise<boolean> { return this.controller.start(); }
  enable(): Promise<void> { return this.controller.enable(); }
  ngOnDestroy(): void { this.controller.dispose(); }
}
