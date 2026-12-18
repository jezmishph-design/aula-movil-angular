import { BehaviorSubject } from 'rxjs';
import { notificationText } from '../notification-text';

export type PushPermission = 'unknown' | 'prompt' | 'granted' | 'denied';
export interface PushMessage {
  messageId?: string;
  notification?: { title?: string; body?: string };
  data?: Record<string, string>;
}
export interface PushListeners {
  token(value: string): void;
  message(value: PushMessage): void;
  opened(value: PushMessage): void;
}
export interface PushPort {
  initialize(): Promise<void>;
  permission(): Promise<PushPermission>;
  requestPermission(): Promise<PushPermission>;
  register(): Promise<void>;
  token(): Promise<string | null>;
  listen(listeners: PushListeners): () => void;
}
export interface PushState {
  readonly connection: 'idle' | 'connecting' | 'ready' | 'error';
  readonly permission: PushPermission;
  readonly token: string;
  readonly enabling: boolean;
  readonly label: string;
  readonly error: string;
}
export interface NotificationReceipt { readonly text: string; readonly receivedAt: string; readonly source: string; }
export interface PushEffects { run(callback: () => void): void; toast(text: string): void; now(): Date; }
const initial: PushState = { connection: 'idle', permission: 'unknown', token: '', enabling: false, label: '', error: '' };
function label(state: PushState): string {
  if (state.connection === 'connecting' || state.enabling) return 'Conectando con Firebase…';
  if (state.error) return state.error;
  if (state.permission === 'denied') return 'Notificaciones desactivadas. Habilita el permiso en los ajustes del dispositivo y pulsa Reintentar.';
  if (state.permission === 'granted' && state.token) return 'Notificaciones activas. Este es el token FCM real de tu instalación.';
  if (state.permission === 'granted') return 'Permiso concedido. Pulsa Reintentar para obtener el token FCM.';
  if (state.token) return 'Token FCM obtenido. Activa el permiso para mostrar notificaciones del sistema.';
  return 'Activa las notificaciones para solicitar permiso y obtener tu token FCM.';
}
/** Coordinación independiente del SDK: los tests usan un puerto simulado, Android usa Firebase real. */
export class NotificationsController {
  private readonly stateSubject = new BehaviorSubject<PushState>({ ...initial, label: label(initial) });
  private readonly messagesSubject = new BehaviorSubject<readonly NotificationReceipt[]>([]);
  readonly state$ = this.stateSubject.asObservable();
  readonly messages$ = this.messagesSubject.asObservable();
  get current(): PushState { return this.stateSubject.value; }
  private initialized = false;
  private initializing?: Promise<boolean>;
  private enabling?: Promise<void>;
  private stopListening?: () => void;
  private disposed = false;
  private readonly seen = new Set<string>();
  constructor(private readonly port: PushPort, private readonly effects: PushEffects) {}
  private patch(value: Partial<PushState>): void {
    if (this.disposed) return;
    this.effects.run(() => {
      const next = { ...this.current, ...value };
      this.stateSubject.next({ ...next, label: label(next) });
    });
  }
  start(): Promise<boolean> {
    if (this.disposed) return Promise.resolve(false);
    if (this.initialized) return Promise.resolve(true);
    if (this.initializing) return this.initializing;
    this.patch({ connection: 'connecting', error: '' });
    this.initializing = this.initialize().finally(() => { this.initializing = undefined; });
    return this.initializing;
  }
  private async initialize(): Promise<boolean> {
    try {
      await this.port.initialize();
      if (this.disposed) return false;
      this.stopListening ??= this.port.listen({
        token: token => { if (typeof token === 'string' && token.trim()) this.patch({ token: token.trim(), connection: 'ready', error: '' }); },
        message: message => this.receive(message, 'Primer plano'),
        opened: message => this.receive(message, 'Notificación abierta')
      });
      this.initialized = true;
      const permission = await this.port.permission();
      this.patch({ permission, connection: 'ready' });
      if (permission === 'granted') await this.updateToken();
      return true;
    } catch {
      this.patch({ connection: 'error', error: 'No se pudo conectar con Firebase. Revisa Internet y tu configuración; pulsa Reintentar.' });
      return false;
    }
  }
  enable(): Promise<void> {
    if (this.disposed) return Promise.resolve();
    if (this.enabling) return this.enabling;
    this.patch({ enabling: true, error: '' });
    this.enabling = this.activate().finally(() => {
      this.enabling = undefined;
      this.patch({ enabling: false });
    });
    return this.enabling;
  }
  private async activate(): Promise<void> {
    // start borra automáticamente una promesa fallida: la primera pulsación reintenta de verdad.
    if (!await this.start() || this.disposed) return;
    try {
      const permission = await this.port.requestPermission();
      this.patch({ permission });
      if (permission !== 'granted' || this.disposed) return;
      await this.port.register();
      if (!this.disposed) await this.updateToken();
    } catch {
      this.patch({ connection: 'error', error: 'No se pudo registrar el dispositivo. Comprueba Internet y Google Play Services y vuelve a intentar.' });
    }
  }
  private async updateToken(): Promise<void> {
    const token = await this.port.token();
    if (typeof token !== 'string' || !token.trim()) throw new Error('Token ausente');
    this.patch({ token: token.trim(), connection: 'ready', error: '' });
  }
  private receive(message: PushMessage, source: string): void {
    if (this.disposed) return;
    const key = message.messageId ? source + ':' + message.messageId : '';
    if (key && this.seen.has(key)) return;
    if (key) {
      this.seen.add(key);
      if (this.seen.size > 100) this.seen.delete(this.seen.values().next().value!);
    }
    this.effects.run(() => {
      const text = notificationText(message);
      this.messagesSubject.next([{ text, source, receivedAt: this.effects.now().toLocaleTimeString() }, ...this.messagesSubject.value].slice(0, 10));
      this.effects.toast(text);
    });
  }
  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.stopListening?.();
    this.stateSubject.complete();
    this.messagesSubject.complete();
    this.seen.clear();
  }
}
