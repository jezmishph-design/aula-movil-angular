import { notificationText } from '../../.test-build/shared/notification-text.js';
describe('Presentación de notificaciones', () => {
  it('combina título y cuerpo de una notificación recibida', () => {
    expect(notificationText({ notification: { title: 'Nuevo curso', body: 'Aprende Angular' } })).toBe('Nuevo curso · Aprende Angular');
  });
  it('admite mensajes de datos y un texto alternativo sin payload', () => {
    expect(notificationText({ data: { body: 'Recordatorio' } })).toBe('Recordatorio');
    expect(notificationText({})).toBe('Nueva notificación de Aula Móvil');
  });
  it('limita la longitud para el Toast', () => {
    expect(notificationText({ notification: { body: 'a'.repeat(500) } }).length).toBe(350);
  });
});
