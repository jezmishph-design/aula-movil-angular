export type MediaFailureCode = 'unavailable' | 'permission-denied' | 'capture-failed' | 'storage-failed' | 'share-failed' | 'busy' | 'empty-text';
export class MediaFailure extends Error {
  constructor(public readonly code: MediaFailureCode) { super(code); this.name = 'MediaFailure'; }
}
export interface CapturedPhoto<Image> {
  readonly image: Image;
  readonly id: string;
  readonly width: number;
  readonly height: number;
  readonly bytes: number;
}
export interface MediaPort<Image> {
  available(): boolean;
  requestPermission(): Promise<void>;
  capture(): Promise<CapturedPhoto<Image> | undefined>;
  cover(): Promise<Image>;
  shareText(text: string): void | Promise<void>;
  shareImage(image: Image): void | Promise<void>;
  protectShared(photo: CapturedPhoto<Image>): void;
  retire(photo: CapturedPhoto<Image>): void;
}
export function mediaErrorMessage(error: unknown): string {
  const code = error instanceof MediaFailure ? error.code : 'capture-failed';
  const messages: Record<MediaFailureCode, string> = {
    unavailable: 'Este dispositivo no tiene una cámara disponible.',
    'permission-denied': 'Permiso de cámara denegado. Puedes habilitarlo en los ajustes de Aula Móvil.',
    'capture-failed': 'No se pudo obtener la fotografía. Vuelve a intentarlo.',
    'storage-failed': 'No se pudo preparar la imagen. Revisa el espacio disponible y vuelve a intentarlo.',
    'share-failed': 'No se pudo abrir el menú de compartir. Comprueba que tengas una aplicación compatible.',
    busy: 'Espera a que termine la operación actual.',
    'empty-text': 'Escribe una recomendación antes de compartir.'
  };
  return messages[code];
}
/** Aplica reglas de captura y compartir; los detalles de ImageSource y filesystem viven en el adaptador. */
export class MediaController<Image> {
  private capturing?: Promise<CapturedPhoto<Image> | undefined>;
  private sharing = false;
  constructor(private readonly port: MediaPort<Image>) {}
  capture(): Promise<CapturedPhoto<Image> | undefined> {
    if (this.sharing) return Promise.reject(new MediaFailure('busy'));
    if (this.capturing) return this.capturing;
    this.capturing = this.take().finally(() => { this.capturing = undefined; });
    return this.capturing;
  }
  private async take(): Promise<CapturedPhoto<Image> | undefined> {
    if (!this.port.available()) throw new MediaFailure('unavailable');
    try { await this.port.requestPermission(); } catch { throw new MediaFailure('permission-denied'); }
    try { return await this.port.capture(); }
    catch (error) { throw error instanceof MediaFailure ? error : new MediaFailure('capture-failed'); }
  }
  private async share(operation: () => void | Promise<void>): Promise<void> {
    if (this.sharing || this.capturing) throw new MediaFailure('busy');
    this.sharing = true;
    try { await operation(); }
    catch (error) { throw error instanceof MediaFailure ? error : new MediaFailure('share-failed'); }
    finally { this.sharing = false; }
  }
  text(value: string): Promise<void> {
    const text = value.trim().slice(0, 1000);
    if (!text) return Promise.reject(new MediaFailure('empty-text'));
    return this.share(() => this.port.shareText(text));
  }
  cover(): Promise<void> { return this.share(async () => this.port.shareImage(await this.port.cover())); }
  photo(photo: CapturedPhoto<Image>): Promise<void> {
    return this.share(async () => {
      // La app receptora puede leer el archivo después de cerrar la hoja de compartir.
      this.port.protectShared(photo);
      await this.port.shareImage(photo.image);
    });
  }
  retire(photo: CapturedPhoto<Image>): void { this.port.retire(photo); }
}
