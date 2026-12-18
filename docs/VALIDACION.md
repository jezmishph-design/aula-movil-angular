# Validación — Aula Móvil 3.1

Actualizado: 18 de diciembre de 2026. La entrega 3.0 comprobada por el usuario se conserva en la rama [entrega-verificada-3.0](https://github.com/jezmishph-design/aula-movil-angular/tree/entrega-verificada-3.0).

| Comprobación de 3.1 | Resultado observado | Alcance |
|---|---|---|
| npm test | 91 aprobadas | 31 cliente, nueve API, cinco configuración y 46 Jasmine |
| Jasmine/JUnit | XML generado y verificado | Controladores Firebase/cámara con puertos simulados, reducer/selectores, conservación y payloads; copia en docs/evidencias/karma-junit-3.1.xml |
| Playwright | Ocho recorridos aprobados | Cuatro escenarios web en 1280 y 390 px con Express/SQLite real en memoria |
| Plantillas estrictas | Correcto | Dispositivo con tarjetas, estados y etiquetas accesibles |
| Build web | Correcto | Angular 18.2.14 con herramientas actualizadas |
| Servidor dev | Correcto | Vite actualizado: respuestas 200 en /, /main.js y /cursos |
| Bundle Android / iOS | Correcto | AOT y recursos; comprobación distinta de una APK ejecutada |
| npm audit | 73 avisos; cero críticos | Quedan 20 altos, 46 moderados y siete bajos; informe e implicaciones en SEGURIDAD-DEPENDENCIAS.md |
| Código público y claves | Correcto | Escaneo acotado sin detectar keys Google/configuraciones privadas en los archivos revisados |
| Perfiles locales | Cinco tests aprobados | Desarrollo compatible con archivo anterior, release con huella, rechazos sin sobrescritura y salida sin claves |
| APK + recorrido Android | Correcto en GitHub Actions | APK org.aulamovil.catalogo.smoke en emulador API 30; navegación, compartir texto e imagen, permiso denegado, cancelación, captura y compartir foto |

La APK Android se compiló y el recorrido de controles nativos terminó correctamente en [GitHub Actions](https://github.com/jezmishph-design/aula-movil-angular/actions/runs/50412610224), sobre el commit 4701cce0c5e1e6cad139018d0bce3ae752db59d4. El job check también aprobó las 91 pruebas, los ocho recorridos web, la revisión de dependencias y los bundles. El artefacto android-smoke-evidencias contiene APK, screenshot, XML de la interfaz, logcat y reporte JUnit. El script valida que el APK tenga el package separado de smoke y que el destino sea un emulador antes de instalar o limpiar datos. El workflow usa credenciales sintéticas de un proyecto inexistente y desactiva Firebase remoto y Maps. No utiliza cuentas personales ni permite acreditar recepción real de Firebase o autorización de Maps a partir de ese smoke. La prueba de servicios remotos de 3.1 queda para la instalación personal del usuario después de actualizar.

Los controladores comparten reglas verificables entre los adaptadores reales y los tests; Jasmine no sustituye los SDK por defecto en la app. Los originales Android preparados por la cámara y las copias de compartir se gestionan solo dentro del almacenamiento privado esperado. Las fotografías compartidas se conservan al menos durante el plazo configurado de 24 horas antes de intentar limpiarlas en usos posteriores; la caché puede ser limpiada por el propio sistema.

No se ha publicado una APK release ni ejecutado la app iOS. Los informes de seguridad siguen señalando dependencias; la aprobación funcional no constituye una auditoría de seguridad completa. Véanse [MEJORAS-3.1.md](MEJORAS-3.1.md) y [SEGURIDAD-DEPENDENCIAS.md](SEGURIDAD-DEPENDENCIAS.md).

---

## Registro previo — Aula Móvil 3.0

Actualizado: 18 de diciembre de 2026.

| Comprobación nueva | Resultado observado | Alcance |
|---|---|---|
| `npm test` | 51 aprobadas | 31 cliente, nueve API y 11 Jasmine; ocho de Jasmine prueban el reducer/selectores Redux |
| Karma + karma-junit-reporter | XML generado y verificado | `reports/karma/junit.xml`; copia de la ejecución en `docs/evidencias/karma-junit.xml` |
| Playwright | Cuatro recorridos aprobados | Web con Express y SQLite en memoria, escritorio 1280 px y pantalla 390 px |
| `npm run check:mobile` | Correcto | TypeScript y plantillas con strictTemplates, incluida Dispositivo |
| `npm run build:web` | Correcto | Build de producción con página informativa Dispositivo |
| `npm run bundle:android` | Correcto | JavaScript, recursos y AOT; **no compila ni ejecuta APK** |
| `npm run bundle:ios` | Correcto | Empaquetado AOT; sin ejecución ni configuración de cuenta iOS |
| Configuración ausente | Rechazo claro sin modificar recursos | `npm run configure:native` explica qué archivo local falta |
| XML y espacios | Correcto | Manifest, rutas de FileProvider, Info.plist y `git diff --check` |

La cámara, social-share, FCM y Maps se probaron en Android **por el usuario**, después de configurar sus propias cuentas según [PROYECTO-NATIVO.md](PROYECTO-NATIVO.md). El asistente revisó las capturas y acompañó las pruebas; no ejecutó el emulador del usuario. Las pruebas unitarias de formato del mensaje validan su transformación para el Toast y se distinguen de la prueba manual de recepción real.

## Verificación en Windows y Android reportada por el usuario

El 18 de diciembre de 2026 se completó este recorrido:

| Criterio | Resultado | Procedencia de la evidencia |
|---|---|---|
| 1. Token Firebase propio | Token FCM visible en la app Android tras configurar el archivo propio | Captura de Dispositivo revisada durante el acompañamiento |
| 2. Toast de notificación entrante | Mensaje enviado desde la consola Firebase; recepción y Toast confirmados | Confirmación manual del usuario tras enviar al token de prueba |
| 3. Compartir texto | Función confirmada como correcta | Confirmación manual del usuario |
| 4. Compartir imagen | Función confirmada como correcta | Confirmación manual del usuario |
| 5. Tomar fotografía | Captura y vista previa confirmadas | Confirmación manual del usuario |
| 6. Compartir fotografía tomada | Función confirmada como correcta | Confirmación manual del usuario |
| 7. Google Maps propio | Teselas/calles del mapa cargadas en Android | Captura del mapa revisada tras la configuración propia |
| 8. Marcador | Marcador rojo visible | Captura del mapa revisada |
| 9. Jasmine y reducer Redux | 11 pruebas Jasmine aprobadas, incluidas ocho de reducer/selectores | Captura de terminal Windows con TOTAL: 11 SUCCESS |
| 10. Karma JUnit Reporter | Archivo generado; tests=11, errors=0, failures=0 | Captura de Test-Path y lectura del XML en PowerShell |

La configuración local informó que Firebase y Maps quedaron preparados. La app abrió en Android y se revisaron las pantallas nativas. Tras el envío de prueba desde Firebase, el usuario reportó la llegada del mensaje y confirmó el Toast junto con las cuatro pruebas de cámara/compartir. Este registro no amplía la confirmación a casos de error, permisos denegados, cancelación o entrega en segundo plano que no se hayan reportado.

También se recibieron los resultados de Playwright ejecutado en Windows: **4 passed (23.4s)**, con recorridos de escritorio y pantalla estrecha. La descarga del Chromium incluido quedó sin avanzar; las pruebas se completaron usando el Chrome instalado mediante CHROME_BIN, opción prevista en playwright.config.cjs. No fue necesario modificar las pruebas.

La validación automática del commit de implementación también terminó correctamente en [GitHub Actions](https://github.com/jezmishph-design/aula-movil-angular/actions/runs/50307710432), con el artefacto reportes-junit generado. La copia de XML del repositorio conserva la ejecución local del asistente; no se sustituye por un XML del usuario que no se haya recibido.

Las capturas originales se revisaron en la conversación; no se publican aquí tokens FCM completos, API keys, archivos de configuración propios ni huellas personales del certificado. Cada evaluador debe configurar sus propias cuentas antes de probar las integraciones nativas.

npm ci terminó correctamente en Windows, pero informó dependencias obsoletas y 79 vulnerabilidades (3 bajas, 47 moderadas, 25 altas y 4 críticas). Ese informe no se ha remediado ni auditado individualmente en esta revisión. Las pruebas aprobadas verifican funcionamiento; no equivalen a una auditoría de seguridad ni a una validación de producción.

La ejecución local utilizó Chrome Headless 133 y Node 24; CI se configura con Node 22 y el Chrome del runner. El workflow publica reportes JUnit de Karma y Playwright. Las pruebas funcionales web usan un servidor del build de producción y se cierran al finalizar.

---

## Registro previo — Aula Móvil 2.1

Actualizado: 17 de diciembre de 2026. Esta revisión aplica las recomendaciones de confiabilidad, persistencia, rendimiento y protección manteniendo los diez criterios del proyecto final.

## Comprobaciones automáticas

| Comprobación | Resultado | Alcance |
|---|---|---|
| npm test | 40 pruebas aprobadas: 31 de cliente y 9 de API | Configuración, HTTP, detalles por ID, favoritos, notas, Redux, restauración y fallos de almacenamiento, paginación, autorización, CORS, SQLite y límites |
| npm run check:mobile | Correcto | TypeScript y plantillas móviles con strictTemplates, incluidos los estados de lectura y las nuevas acciones |
| npm run build:web | Correcto | Build Angular de producción |
| npm run bundle:android | Correcto | JavaScript/CSS/AOT con los servicios y el Store; no compila APK |
| npm run bundle:ios | Correcto | JavaScript/CSS/AOT; no ejecuta la aplicación iOS |
| git diff --check | Correcto | Sin errores de espacios en los cambios |

El entorno local usa Node.js 24; el proyecto requiere Node >=22.13 y el workflow verifica Node 22. Las pruebas HTTP usan HttpClient y su backend de pruebas; la compilación AOT valida la inyección real en las aplicaciones. Las pruebas del Store utilizan NgRx Store y Store.select reales.

## Correcciones verificadas

- Un favorito no cambia de estado ni se confirma como guardado si falla la escritura; al reintentar puede guardarse.
- Las notas sobreviven a una nueva instancia; un fallo de escritura conserva la nota anterior.
- El detalle consulta el ID en la API aunque no exista en memoria. Una desconexión admite una copia guardada con aviso. Un 404 no se oculta con esa copia y los datos iniciales locales no se presentan como una respuesta de API.
- Guardar desde un resumen recupera el contenido completo. Las pulsaciones concurrentes comparten una petición y una escritura.
- Probar conexión puede consultar una dirección candidata sin guardarla.
- La clave de creación solo se envía en POST y se asocia a su origen. Los GET no la llevan y se bloquea su envío a servidores HTTP externos.
- Los estados de lectura se restauran sin E/S en el reducer. La persistencia informa fallos y permite reintentar. Los datos dañados no se sobrescriben automáticamente al arrancar; entradas inválidas/repetidas se filtran.
- La API pagina y devuelve resúmenes. El detalle conserva lecciones. La creación externa exige clave; los límites responden 429 y vuelven a permitir tráfico al vencer su ventana; catálogo e historial quedan acotados.

## Prueba real de navegador con Express/SQLite

Chromium ejecutó el recorrido a 1280 px y 390 px con API real en memoria:

- Arranque con la restauración del Store.
- Settings: prueba de conexión correcta y fallida.
- Simulación de cuota de almacenamiento para favoritos: error visible, ícono sin cambiar y reintento exitoso.
- Leer ahora: selección, cambio a En lectura y Finalizado y conservación tras recargar.
- Nota guardada y recuperada después de recargar el detalle.
- Creación de un taller y apertura directa por URL, incluyendo recarga sin haberlo guardado antes.
- Desconexión sin copia persistida: error visible. Con favorito guardado: detalle recuperado con aviso de copia. ID inexistente: error real.
- Sin errores de Angular ni desbordamiento horizontal en los dos tamaños.

Una prueba adicional con más de 12 cursos verificó las páginas Anterior/Siguiente y que no adopten un texto nuevo que aún no se ha enviado con Buscar.

Otra prueba de navegador utilizó una API con una clave de prueba: rechazo 401 visible sin clave, configuración de la clave en Settings, POST autorizado, GET sin credenciales y ausencia de herencia de la clave al cambiar de origen. Las fixtures de navegador aumentaron los límites para generar datos de paginación; los límites se comprobaron por separado en las pruebas de API.

SQLite en disco, su reapertura y la permanencia de cursos/historial se verifican en las pruebas de API con archivos temporales.

## Confirmación manual del usuario: web, Android y ngrok

El usuario configuró su URL HTTPS de ngrok y reportó desde Settings el mensaje de conexión correcta con la API y SQLite. Después confirmó que la prueba web era correcta. Tras recibir los pasos para ejecutar y comprobar Android, confirmó también que las pruebas indicadas resultaron correctas.

Esta confirmación corresponde al recorrido solicitado: búsqueda y apertura de cursos, favoritos, Leer ahora en Inicio, cambio de nombre, nota y estado de lectura, y conservación al cerrar/reabrir la aplicación. Se registra como una prueba manual reportada por el usuario en su equipo, separada de las pruebas automáticas y del navegador ejecutadas por el asistente.

El asistente no ejecutó Android desde este entorno ni utilizó las credenciales de la cuenta ngrok. No se incluyen authtokens, claves ni la dirección temporal del túnel en este registro. La creación protegida de talleres, los límites y los demás casos de error mantienen las comprobaciones automáticas/locales descritas arriba; la confirmación del usuario no se amplía a recorridos que no haya indicado.

La ejecución iOS requiere macOS y Xcode y permanece pendiente. Para complementar la evaluación por pares pueden registrarse capturas o un video real del recorrido de DEMO.md.

## Persistencia y alcance

Nombre, URL, clave por origen, favoritos, notas y lecturas con estado se guardan localmente. Cursos e historial están en SQLite de la API. No se sincronizan perfiles ni notas entre dispositivos. Los cambios locales de categoría son de presentación y una nueva consulta recupera los datos del servidor.

La clave de creación y los límites están orientados a una demostración de una sola instancia: no son un sistema de cuentas/roles ni un limitador distribuido. No se anuncia una validación de producción.
