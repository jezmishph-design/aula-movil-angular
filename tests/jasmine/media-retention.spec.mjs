import { mediaCanBeRemoved, MEDIA_RETENTION_MS, isOwnedMediaName } from '../../.test-build/shared/device/media-retention.js';
const now = Date.now(); const old = now - MEDIA_RETENTION_MS - 1;
describe('Conservación segura de temporales propios', () => {
  it('no elimina una foto compartida hace menos de 24 horas', () => {
    expect(mediaCanBeRemoved('aula-photo-abc.jpg', 'prepared', now - 60000, now, new Set())).toBeFalse();
  });
  it('admite eliminar un temporal propio vencido', () => {
    expect(mediaCanBeRemoved('aula-photo-abc.jpg', 'prepared', old, now, new Set())).toBeTrue();
  });
  it('conserva una foto activa aunque sea antigua', () => {
    expect(mediaCanBeRemoved('aula-photo-abc.jpg', 'prepared', old, now, new Set(['aula-photo-abc.jpg']))).toBeFalse();
  });
  it('no borra archivos ajenos, recorridos de directorios ni fechas inválidas', () => {
    for (const name of ['vacaciones.jpg', '../aula-photo-abc.jpg', 'aula-photo-a.jpg/otro']) expect(mediaCanBeRemoved(name, 'prepared', old, now, new Set())).toBeFalse();
    expect(mediaCanBeRemoved('aula-photo-a.jpg', 'prepared', NaN, now, new Set())).toBeFalse();
  });
  it('reconoce solo nombres de cámara/compartir propios en el directorio del plugin', () => {
    expect(isOwnedMediaName('socialsharing1.jpg', 'plugin')).toBeTrue();
    expect(isOwnedMediaName('NSIMG_20261218_100000.jpg', 'plugin')).toBeTrue();
    expect(isOwnedMediaName('mi-foto.jpg', 'plugin')).toBeFalse();
  });
});
