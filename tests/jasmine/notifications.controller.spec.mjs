import { NotificationsController } from '../../.test-build/shared/device/notifications.controller.js';
function fixture() {
  let listeners;
  let permission = 'prompt';
  const stop = jasmine.createSpy('stop');
  const port = {
    initialize: jasmine.createSpy('initialize').and.resolveTo(),
    permission: jasmine.createSpy('permission').and.callFake(async () => permission),
    requestPermission: jasmine.createSpy('requestPermission').and.callFake(async () => permission),
    register: jasmine.createSpy('register').and.resolveTo(),
    token: jasmine.createSpy('token').and.resolveTo('token-de-prueba'),
    listen: jasmine.createSpy('listen').and.callFake(value => { listeners = value; return stop; })
  };
  const effects = { run: fn => fn(), toast: jasmine.createSpy('toast'), now: () => new Date('2026-12-18T12:00:00Z') };
  const controller = new NotificationsController(port, effects);
  return { controller, port, effects, stop, listeners: () => listeners, permission: value => { permission = value; } };
}
describe('Notificaciones: estados y coordinación con el puerto Firebase', () => {
  it('distingue un token recibido del permiso para notificaciones', async () => {
    const f = fixture(); await f.controller.start(); f.listeners().token('token-renovado');
    expect(f.controller.current.token).toBe('token-renovado');
    expect(f.controller.current.permission).toBe('prompt');
    expect(f.controller.current.label).toContain('Activa el permiso');
  });
  it('actualiza el estado inicial cuando ya hay permiso y token', async () => {
    const f = fixture(); f.permission('granted'); await f.controller.start();
    expect(f.controller.current.label).toContain('Notificaciones activas');
    expect(f.controller.current.connection).toBe('ready');
  });
  it('la primera pulsación reintenta después de fallar el arranque', async () => {
    const f = fixture(); let calls = 0;
    f.port.initialize.and.callFake(async () => { if (++calls === 1) throw new Error('sin conexión'); });
    expect(await f.controller.start()).toBeFalse();
    f.permission('granted'); await f.controller.enable();
    expect(f.port.initialize).toHaveBeenCalledTimes(2);
    expect(f.controller.current.token).toBe('token-de-prueba');
    expect(f.controller.current.connection).toBe('ready');
  });
  it('un fallo de conexión termina el indicador y permite otro intento', async () => {
    const f = fixture(); f.port.initialize.and.rejectWith(new Error('offline'));
    await f.controller.enable();
    expect(f.controller.current.enabling).toBeFalse();
    expect(f.controller.current.connection).toBe('error');
    f.port.initialize.and.resolveTo(); f.permission('granted'); await f.controller.enable();
    expect(f.controller.current.connection).toBe('ready');
  });
  it('permiso denegado no registra ni solicita token', async () => {
    const f = fixture(); f.permission('denied'); await f.controller.enable();
    expect(f.controller.current.permission).toBe('denied');
    expect(f.port.register).not.toHaveBeenCalled();
    expect(f.port.token).not.toHaveBeenCalled();
    expect(f.controller.current.label).toContain('ajustes');
  });
  it('permite conceder el permiso en un intento posterior', async () => {
    const f = fixture(); f.permission('denied'); await f.controller.enable();
    f.permission('granted'); await f.controller.enable();
    expect(f.controller.current.permission).toBe('granted');
    expect(f.controller.current.label).toContain('Notificaciones activas');
  });
  it('coalesce pulsaciones simultáneas sin duplicar listeners o registros', async () => {
    const f = fixture(); f.permission('granted');
    const first = f.controller.enable(); const second = f.controller.enable();
    expect(first).toBe(second); await Promise.all([first, second]);
    expect(f.port.listen).toHaveBeenCalledTimes(1); expect(f.port.register).toHaveBeenCalledTimes(1);
  });
  it('un token vacío se informa y puede recuperarse sin reinicializar listeners', async () => {
    const f = fixture(); f.permission('granted'); f.port.token.and.resolveTo('');
    await f.controller.enable(); expect(f.controller.current.connection).toBe('error');
    f.port.token.and.resolveTo('nuevo'); await f.controller.enable();
    expect(f.controller.current.token).toBe('nuevo'); expect(f.port.listen).toHaveBeenCalledTimes(1);
  });
  it('la renovación actualiza el token visible', async () => {
    const f = fixture(); f.permission('granted'); await f.controller.start(); f.listeners().token('renovado');
    expect(f.controller.current.token).toBe('renovado'); expect(f.controller.current.label).toContain('Notificaciones activas');
  });
  it('un token renovado recupera el estado tras un fallo transitorio de registro', async () => {
    const f = fixture(); f.permission('granted'); f.port.register.and.rejectWith(new Error('offline'));
    await f.controller.enable(); expect(f.controller.current.connection).toBe('error');
    f.listeners().token('token-recuperado');
    expect(f.controller.current.connection).toBe('ready'); expect(f.controller.current.error).toBe('');
    expect(f.controller.current.label).toContain('Notificaciones activas');
  });
  it('una recepción real del puerto genera Toast y registro; descarta duplicados por id y origen', async () => {
    const f = fixture(); await f.controller.start(); let messages;
    f.controller.messages$.subscribe(value => { messages = value; });
    const message = { messageId: 'm1', notification: { title: 'Curso', body: 'Disponible' } };
    f.listeners().message(message); f.listeners().message(message);
    expect(f.effects.toast).toHaveBeenCalledOnceWith('Curso · Disponible'); expect(messages.length).toBe(1);
    f.listeners().opened(message);
    expect(messages.length).toBe(2); expect(messages[0].source).toBe('Notificación abierta');
  });
  it('dos mensajes distintos con el mismo texto se conservan', async () => {
    const f = fixture(); await f.controller.start();
    f.listeners().message({ messageId: 'a', data: { body: 'Hola' } });
    f.listeners().message({ messageId: 'b', data: { body: 'Hola' } });
    expect(f.effects.toast).toHaveBeenCalledTimes(2);
  });
  it('el historial está acotado a diez mensajes', async () => {
    const f = fixture(); await f.controller.start(); let messages;
    f.controller.messages$.subscribe(value => { messages = value; });
    for (let i = 0; i < 20; i++) f.listeners().message({ messageId: String(i), data: { body: String(i) } });
    expect(messages.length).toBe(10); expect(messages[0].text).toBe('19');
  });
  it('libera listeners una sola vez e ignora eventos tardíos', async () => {
    const f = fixture(); await f.controller.start(); f.controller.dispose(); f.controller.dispose();
    f.listeners().token('tardío'); f.listeners().message({ data: { body: 'Tardío' } });
    expect(f.stop).toHaveBeenCalledTimes(1); expect(f.effects.toast).not.toHaveBeenCalled(); expect(f.controller.current.token).toBe('');
  });
  it('no instala listeners si se destruye durante la inicialización', async () => {
    const f = fixture(); let resolve;
    f.port.initialize.and.returnValue(new Promise(done => { resolve = done; }));
    const pending = f.controller.start(); f.controller.dispose(); resolve();
    expect(await pending).toBeFalse(); expect(f.port.listen).not.toHaveBeenCalled();
  });
});
