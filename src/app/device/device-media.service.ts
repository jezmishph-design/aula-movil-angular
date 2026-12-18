import { Injectable } from '@angular/core';
import { Application, File, Folder, ImageSource, Screen, isAndroid, knownFolders, path } from '@nativescript/core';
import { isAvailable, requestCameraPermissions, takePicture } from '@nativescript/camera';
import { shareImage, shareText } from '@nativescript/social-share';
import { MediaController, MediaFailure } from '@shared/device/media.controller';
import type { CapturedPhoto, MediaPort } from '@shared/device/media.controller';
import { isOwnedMediaName, MAX_PHOTO_BYTES, MAX_PHOTO_SIDE, mediaCanBeRemoved } from '@shared/device/media-retention';

class NativeMediaPort implements MediaPort<ImageSource> {
  private readonly active = new Set<string>();
  private readonly folder = knownFolders.temp().getFolder('aula-photos');
  private readonly journal = this.folder.getFile('shared-at.json');
  private lastShared: Record<string, number> = this.readJournal();
  private cleanup?: Promise<void>;
  constructor() { void this.sweep(); }
  private readJournal(): Record<string, number> {
    try {
      const value: unknown = JSON.parse(this.journal.readTextSync());
      if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
      return Object.fromEntries(Object.entries(value).filter(([name, time]) => isOwnedMediaName(name, 'prepared') && typeof time === 'number' && Number.isFinite(time)));
    } catch { return {}; }
  }
  available(): boolean { return Boolean(isAvailable()); }
  async requestPermission(): Promise<void> { await requestCameraPermissions(); }
  async capture(): Promise<CapturedPhoto<ImageSource> | undefined> {
    await this.sweep();
    // Camera 5 usa DIP y multiplica por densidad: limitar el tamaño solicitado en píxeles reales.
    const size = Math.max(1, Math.floor(MAX_PHOTO_SIDE / Screen.mainScreen.scale));
    let rawPath = '';
    let preparedPath = '';
    try {
      const asset = await takePicture({ width: size, height: size, keepAspectRatio: true, saveToGallery: false });
      if (!asset) return undefined;
      rawPath = isAndroid && typeof asset.android === 'string' ? asset.android : '';
      let image = await ImageSource.fromAsset(asset);
      if (Math.max(image.width, image.height) > MAX_PHOTO_SIDE) image = await image.resizeAsync(MAX_PHOTO_SIDE, { filter: true });
      const id = `aula-photo-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}.jpg`;
      preparedPath = path.join(this.folder.path, id);
      if (!await image.saveToFileAsync(preparedPath, 'jpg', 80)) throw new MediaFailure('storage-failed');
      const bytes = File.fromPath(preparedPath).size;
      if (bytes > MAX_PHOTO_BYTES) throw new MediaFailure('storage-failed');
      this.active.add(id);
      return { image, id, width: image.width, height: image.height, bytes };
    } catch (error) {
      if (preparedPath && File.exists(preparedPath)) await File.fromPath(preparedPath).remove().catch(() => {});
      const message = error instanceof Error ? error.message : String(error);
      if (/^(cancelled|canceled|The user cancelled the request\.)$/i.test(message)) return undefined;
      throw error instanceof MediaFailure ? error : new MediaFailure('capture-failed');
    } finally {
      // Solo el archivo recién devuelto por nuestra captura y solo dentro del directorio privado del plugin.
      const plugin = this.pluginFolder();
      const rawFile = rawPath && File.exists(rawPath) ? File.fromPath(rawPath) : undefined;
      if (rawFile && plugin && rawFile.parent.path === plugin.path && isOwnedMediaName(rawFile.name, 'plugin')) {
        await rawFile.remove().catch(() => {});
      }
    }
  }
  cover(): Promise<ImageSource> { return ImageSource.fromFile('~/assets/share-card.png'); }
  shareText(text: string): void { shareText(text, 'Mi recomendación · Aula Móvil'); }
  shareImage(image: ImageSource): void {
    shareImage(image, { caption: 'Mi aprendizaje con Aula Móvil', subject: 'Aula Móvil', fileFormat: 'jpg' });
    void this.sweep();
  }
  protectShared(photo: CapturedPhoto<ImageSource>): void {
    if (!isOwnedMediaName(photo.id, 'prepared')) throw new MediaFailure('storage-failed');
    this.lastShared[photo.id] = Date.now();
    // Persistir antes de compartir para conservar el plazo de lectura tras reiniciar la app.
    try { this.journal.writeTextSync(JSON.stringify(this.lastShared)); }
    catch { throw new MediaFailure('storage-failed'); }
  }
  retire(photo: CapturedPhoto<ImageSource>): void { this.active.delete(photo.id); void this.sweep(); }
  private pluginFolder(): Folder | undefined {
    if (!isAndroid) return undefined;
    const directory = Application.android.context?.getExternalFilesDir(null as unknown as string);
    return directory ? Folder.fromPath(directory.getAbsolutePath()) : undefined;
  }
  private sweep(): Promise<void> {
    return this.cleanup ??= this.removeExpired().catch(() => {}).finally(() => { this.cleanup = undefined; });
  }
  private async removeExpired(): Promise<void> {
    const roots: Array<[Folder, 'prepared' | 'plugin']> = [[this.folder, 'prepared']];
    const plugin = this.pluginFolder();
    if (plugin) roots.push([plugin, 'plugin']);
    for (const [folder, location] of roots) for (const entity of await folder.getEntities()) {
      if (!(entity instanceof File)) continue;
      const effectiveTime = Math.max(entity.lastModified.getTime(), location === 'prepared' ? this.lastShared[entity.name] || 0 : 0);
      if (!mediaCanBeRemoved(entity.name, location, effectiveTime, Date.now(), this.active)) continue;
      try { await entity.remove(); delete this.lastShared[entity.name]; } catch { /* Reintentar en el próximo barrido. */ }
    }
    this.journal.writeTextSync(JSON.stringify(this.lastShared));
  }
}
@Injectable({ providedIn: 'root' })
export class DeviceMediaService {
  private readonly controller = new MediaController(new NativeMediaPort());
  capture(): Promise<CapturedPhoto<ImageSource> | undefined> { return this.controller.capture(); }
  text(text: string): Promise<void> { return this.controller.text(text); }
  cover(): Promise<void> { return this.controller.cover(); }
  photo(photo: CapturedPhoto<ImageSource>): Promise<void> { return this.controller.photo(photo); }
  retire(photo: CapturedPhoto<ImageSource>): void { this.controller.retire(photo); }
}
