import { Inject, Injectable, InjectionToken } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { API_CONFIG } from './api.config';

export interface KeyValueStorage { get(key: string): string | null; set(key: string, value: string): void; }
export const APP_SETTINGS = new InjectionToken<KeyValueStorage>('APP_SETTINGS');
export const DEFAULT_API_URL = new InjectionToken<string>('DEFAULT_API_URL');
export function normalizeApiUrl(value: string): string | null {
  // NativeScript 8 no garantiza el objeto URL del navegador. Esta regla es portable.
  const match = /^(https?):\/\/([a-z0-9.-]+)(?::([0-9]{1,5}))?\/?$/i.exec(value.trim());
  if (!match) return null;
  const scheme = match[1].toLowerCase(), host = match[2].toLowerCase();
  if (host.length > 253 || !host.split('.').every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label))) return null;
  if (/^\d+\.\d+\.\d+\.\d+$/.test(host) && host.split('.').some(part => Number(part) > 255)) return null;
  const port = match[3] ? Number(match[3]) : null;
  if (port !== null && (port < 1 || port > 65535)) return null;
  const suffix = port !== null && !(scheme === 'http' && port === 80) && !(scheme === 'https' && port === 443) ? ':' + port : '';
  return scheme + '://' + host + suffix;
}
@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly userSubject: BehaviorSubject<string>;
  readonly username$;
  private baseUrl: string;
  constructor(@Inject(APP_SETTINGS) private readonly storage: KeyValueStorage,
    @Inject(DEFAULT_API_URL) defaultUrl: string) {
    const read = (key: string) => { try { return storage.get(key); } catch { return null; } };
    const storedName = read('aula-username')?.trim();
    this.userSubject = new BehaviorSubject(storedName && storedName.length >= 2 && storedName.length <= 40 ? storedName : 'Estudiante');
    this.username$ = this.userSubject.asObservable();
    this.baseUrl = normalizeApiUrl(read('aula-api-url') ?? '') ?? normalizeApiUrl(API_CONFIG.ngrokUrl) ?? defaultUrl;
  }
  get username(): string { return this.userSubject.value; }
  get apiBaseUrl(): string { return this.baseUrl; }
  get writeToken(): string {
    try { return this.storage.get('aula-write-token:' + this.baseUrl) ?? ''; } catch { return ''; }
  }
  saveWriteToken(value: string): string | null {
    const token = value.trim();
    if (token && (token.length < 16 || token.length > 256 || /\s/.test(token))) return 'La clave debe tener de 16 a 256 caracteres sin espacios.';
    try { this.storage.set('aula-write-token:' + this.baseUrl, token); return null; }
    catch { return 'No se pudo guardar la clave en este dispositivo.'; }
  }
  saveUsername(value: string): string | null {
    const name = value.trim();
    if (name.length < 2 || name.length > 40) return 'Escribe un nombre de 2 a 40 caracteres.';
    try { this.storage.set('aula-username', name); } catch { return 'No se pudo guardar el nombre en este dispositivo.'; }
    this.userSubject.next(name);
    return null;
  }
  saveApiUrl(value: string): string | null {
    const url = normalizeApiUrl(value);
    if (!url) return 'Escribe una URL base HTTP o HTTPS, sin rutas, usuario ni parámetros.';
    try { this.storage.set('aula-api-url', url); } catch { return 'No se pudo guardar la dirección en este dispositivo.'; }
    this.baseUrl = url;
    return null;
  }
}
