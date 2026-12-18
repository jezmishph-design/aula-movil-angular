import { courseShareText } from '../../.test-build/shared/course-share.js';
import { notificationText } from '../../.test-build/shared/notification-text.js';
describe('Contenido compartible y payloads inesperados', () => {
  it('incluye el curso elegido, su descripción y duración sin enlaces locales', () => {
    const value = courseShareText({ title: 'Angular', description: 'Componentes', level: 'Inicial', minutes: 30 });
    expect(value).toContain('Angular'); expect(value).toContain('Componentes'); expect(value).toContain('30 min');
    expect(value).not.toContain('localhost'); expect(value).not.toContain('ngrok');
  });
  it('acota recomendaciones largas', () => {
    expect(courseShareText({ title: 'A', description: 'a'.repeat(2000), level: 'Inicial', minutes: 10 }).length).toBe(1000);
  });
  it('tolera notificaciones incompletas o campos que no son texto', () => {
    for (const value of [null, 2, {}, { notification: { title: 4 }, data: { body: false } }]) expect(notificationText(value)).toBe('Nueva notificación de Aula Móvil');
  });
});
