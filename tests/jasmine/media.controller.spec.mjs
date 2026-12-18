import { MediaController, MediaFailure, mediaErrorMessage } from '../../.test-build/shared/device/media.controller.js';
function fixture() {
  const photo = { image: { native: 'simulado' }, id: 'aula-photo-a.jpg', width: 1200, height: 800, bytes: 50000 };
  const port = {
    available: jasmine.createSpy('available').and.returnValue(true), requestPermission: jasmine.createSpy('permission').and.resolveTo(),
    capture: jasmine.createSpy('capture').and.resolveTo(photo), cover: jasmine.createSpy('cover').and.resolveTo({ cover: true }),
    shareText: jasmine.createSpy('shareText'), shareImage: jasmine.createSpy('shareImage'), protectShared: jasmine.createSpy('protectShared'), retire: jasmine.createSpy('retire')
  };
  return { port, photo, controller: new MediaController(port) };
}
describe('Cámara y compartir mediante puertos nativos simulados', () => {
  it('distingue un dispositivo sin cámara y no solicita permiso', async () => {
    const f = fixture(); f.port.available.and.returnValue(false);
    await expectAsync(f.controller.capture()).toBeRejectedWith(jasmine.objectContaining({ code: 'unavailable' }));
    expect(f.port.requestPermission).not.toHaveBeenCalled();
  });
  it('distingue permiso denegado y no abre la cámara', async () => {
    const f = fixture(); f.port.requestPermission.and.rejectWith(new Error('denegado'));
    await expectAsync(f.controller.capture()).toBeRejectedWith(jasmine.objectContaining({ code: 'permission-denied' }));
    expect(f.port.capture).not.toHaveBeenCalled();
  });
  it('cancelar conserva un resultado normal y permite volver a capturar', async () => {
    const f = fixture(); f.port.capture.and.resolveTo(undefined);
    expect(await f.controller.capture()).toBeUndefined();
    f.port.capture.and.resolveTo(f.photo); expect(await f.controller.capture()).toBe(f.photo);
  });
  it('distingue fallo de captura y de almacenamiento', async () => {
    const f = fixture(); f.port.capture.and.rejectWith(new Error('cámara fallida'));
    await expectAsync(f.controller.capture()).toBeRejectedWith(jasmine.objectContaining({ code: 'capture-failed' }));
    f.port.capture.and.rejectWith(new MediaFailure('storage-failed'));
    await expectAsync(f.controller.capture()).toBeRejectedWith(jasmine.objectContaining({ code: 'storage-failed' }));
  });
  it('evita abrir dos cámaras ante pulsaciones concurrentes', async () => {
    const f = fixture(); const first = f.controller.capture(); const second = f.controller.capture();
    expect(first).toBe(second); await first; expect(f.port.capture).toHaveBeenCalledTimes(1);
  });
  it('comparte el texto limpio y rechaza recomendaciones vacías', async () => {
    const f = fixture(); await f.controller.text('  Aprende Angular  ');
    expect(f.port.shareText).toHaveBeenCalledOnceWith('Aprende Angular');
    await expectAsync(f.controller.text(' ')).toBeRejectedWith(jasmine.objectContaining({ code: 'empty-text' }));
  });
  it('comparte la imagen local de portada', async () => {
    const f = fixture(); await f.controller.cover(); expect(f.port.shareImage).toHaveBeenCalledOnceWith({ cover: true });
  });
  it('protege la fotografía antes de compartirla, y retirarla solicita limpieza diferida', async () => {
    const f = fixture(); await f.controller.photo(f.photo);
    expect(f.port.protectShared).toHaveBeenCalledBefore(f.port.shareImage);
    expect(f.port.shareImage).toHaveBeenCalledWith(f.photo.image);
    f.controller.retire(f.photo); expect(f.port.retire).toHaveBeenCalledOnceWith(f.photo);
  });
  it('un fallo al compartir permite reintentar y no cambia la fotografía', async () => {
    const f = fixture(); f.port.shareImage.and.throwError('sin aplicación');
    await expectAsync(f.controller.photo(f.photo)).toBeRejectedWith(jasmine.objectContaining({ code: 'share-failed' }));
    f.port.shareImage.and.stub(); await f.controller.photo(f.photo); expect(f.photo.id).toBe('aula-photo-a.jpg');
  });
  it('evita dos hojas de compartir simultáneas', async () => {
    const f = fixture(); let resolve; f.port.shareText.and.returnValue(new Promise(done => { resolve = done; }));
    const pending = f.controller.text('Uno');
    await expectAsync(f.controller.text('Dos')).toBeRejectedWith(jasmine.objectContaining({ code: 'busy' }));
    resolve(); await pending;
  });
  it('no inicia compartir mientras la cámara está pendiente', async () => {
    const f = fixture(); let resolve;
    f.port.capture.and.returnValue(new Promise(done => { resolve = done; }));
    const capture = f.controller.capture();
    await expectAsync(f.controller.text('Curso')).toBeRejectedWith(jasmine.objectContaining({ code: 'busy' }));
    resolve(f.photo); await capture;
    await f.controller.text('Curso'); expect(f.port.shareText).toHaveBeenCalledOnceWith('Curso');
  });
  it('genera instrucciones diferentes para permiso, captura y almacenamiento', () => {
    expect(mediaErrorMessage(new MediaFailure('permission-denied'))).toContain('ajustes');
    expect(mediaErrorMessage(new MediaFailure('storage-failed'))).toContain('espacio');
    expect(mediaErrorMessage(new MediaFailure('unavailable'))).toContain('disponible');
  });
});
