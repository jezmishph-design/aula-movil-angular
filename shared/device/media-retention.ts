export const MEDIA_RETENTION_MS = 24 * 60 * 60 * 1000;
export const MAX_PHOTO_SIDE = 1600;
export const MAX_PHOTO_BYTES = 3 * 1024 * 1024;
/** Solo las convenciones propias de los plugins usados por esta app, dentro del directorio privado. */
export function isOwnedMediaName(name: string, location: 'prepared' | 'plugin'): boolean {
  return location === 'prepared' ? /^aula-photo-[a-z0-9-]+\.jpg$/.test(name)
    : /^(?:NSIMG_[0-9_]+|socialsharing[0-9]+)\.jpg$/.test(name);
}
export function mediaCanBeRemoved(name: string, location: 'prepared' | 'plugin', lastModified: number, now: number, protectedNames: ReadonlySet<string>): boolean {
  return isOwnedMediaName(name, location) && Number.isFinite(lastModified) && lastModified > 0 &&
    now - lastModified >= MEDIA_RETENTION_MS && !protectedNames.has(name);
}
