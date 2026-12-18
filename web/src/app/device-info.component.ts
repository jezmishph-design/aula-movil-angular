import { Component } from '@angular/core';
@Component({ selector: 'app-device-info', template: `
  <section class="detail-panel"><p class="eyebrow">CAPACIDADES NATIVAS</p><h1>Tu aprendizaje en el dispositivo</h1>
  <p>Abre Aula Móvil en Android y entra al menú <strong>Dispositivo</strong> para probar estas funciones:</p>
  <ul><li>Recibir notificaciones de Firebase y ver el token FCM real.</li>
  <li>Compartir texto y la imagen de Aula Móvil mediante el menú del teléfono.</li>
  <li>Tomar una fotografía, verla y compartirla.</li>
  <li>Consultar Google Maps con un marcador de la Biblioteca Central de la UNAM.</li></ul>
  <p>Esta versión web permite comprobar el catálogo, favoritos, Settings y Redux. Las integraciones de esta sección utilizan plugins nativos de Android y requieren la app instalada.</p>
  <a class="primary" href="https://github.com/jezmishph-design/aula-movil-angular/blob/main/docs/PROYECTO-NATIVO.md" target="_blank" rel="noopener">Guía de configuración y pruebas en Android</a>
  <p><a routerLink="/cursos">Volver al catálogo</a></p></section>` })
export class DeviceInfoComponent {}
