# Aula Móvil 3.1 — Aplicación de las recomendaciones

Se conserva la versión que el usuario comprobó en Android en la rama [entrega-verificada-3.0](https://github.com/jezmishph-design/aula-movil-angular/tree/entrega-verificada-3.0). La revisión 3.1 aplica las mejoras en una rama y PR independientes antes de integrarlas.

## Cambios y comprobación

| Recomendación | Cambio aplicado | Comprobación |
|---|---|---|
| Dependencias | Angular 18.2, herramientas y Playwright actualizados; cuatro overrides de seguridad comprobados | npm audit: 79 → 73 avisos, críticos 4 → 0; avisos restantes explícitos |
| Estados Firebase | Conexión, permiso, token y operación en curso independientes; renovación actualiza la información | Jasmine con puerto Firebase simulado |
| Reintento desde la primera pulsación | Las promesas fallidas dejan de quedar retenidas; las pulsaciones concurrentes comparten la operación | Fallo inicial, recuperación y concurrencia probados |
| Cámara | Permiso denegado, cámara ausente, cancelación y fallos de captura/almacenamiento diferenciados | Jasmine con puerto de cámara simulado y recorrido Android |
| Pruebas | Controladores compartidos independientes del SDK; adapters NativeScript utilizan plugins reales | 46 Jasmine, además de las pruebas existentes y cinco nuevas de configuración |
| Automatización Android | Workflow instala SDK, compila APK debug e inicia un emulador API 30 de 4 KB | UIAutomator/adb navega, abre compartir, deniega permiso, cancela y confirma una foto y la comparte |
| Fotografías | Lado máximo de 1600 píxeles, JPEG preparado con calidad 80 y máximo de 3 MiB; originales privados liberados después de convertir | Reglas de conservación probadas; captura real en el recorrido Android |
| Temporales | Limpieza diferida de nombres propios dentro de directorios privados; fotografía activa protegida y plazo renovado al compartir | Reglas para archivos ajenos, fechas inválidas y fotos activas/vencidas |
| Interfaz y accesibilidad | Tarjetas, títulos con ajuste de línea, mensajes junto a la operación, botones de al menos 48 DIP y etiquetas accesibles | Plantillas estrictas; recorrido Android; revisión visual final en el dispositivo del usuario |
| Claves | Perfiles locales development/release, validación del paquete Firebase y escaneo acotado de código público | Cinco tests de configuración, sin claves reales ni salida de valores |
| Compartir cursos | Botón en el detalle Android/web con título, descripción, nivel y duración; web ofrece portapapeles o texto seleccionable | Jasmine del formato y cuatro pruebas web adicionales (dos escenarios × dos tamaños) |

## Qué cambia en Dispositivo

- Notificaciones distingue el permiso de Android del token. Un token por sí solo no se presenta como permiso concedido.
- El token real está en un panel Mostrar/Ocultar y puede copiarse para Firebase, conservando el criterio de la actividad.
- El historial limita la memoria a diez recepciones y descarta repeticiones por id y origen. Abrir una notificación se registra como un evento distinto de recibirla.
- Los permisos se solicitan cuando el usuario activa la función. Un permiso denegado muestra instrucciones para volver a habilitarlo y reintentar.
- Cancelar la cámara es un resultado normal. Una nueva captura fallida conserva la foto anterior y la vista previa se libera al salir de la pantalla.
- La app deshabilita acciones mientras captura o inicia otra hoja de compartir; compartir no se confirma como entrega al destinatario, solo como apertura de la hoja del sistema.
- Los mensajes no se interpretan como HTML ni se ejecutan enlaces de su payload.

## Conservación de imágenes

La foto se prepara en el directorio temporal propio aula-photos. El nombre/id lo genera la app y la limpieza solo reconoce su convención de nombres, dentro de ese directorio. Se solicita a Camera una resolución corregida por densidad y se aplica además un límite real de píxeles a ImageSource. La cota de bytes corresponde al JPEG preparado; el plugin social-share puede volver a codificar su propia copia.

La vista previa activa no se elimina. Compartir registra la fecha antes de abrir la hoja del sistema, para que el plazo sobreviva al cierre de la app. La limpieza ocurre en usos posteriores, a partir de 24 horas desde la última modificación o compartición. No es un borrado garantizado exactamente a las 24 horas ni evita que el sistema limpie su propia caché. No se pueden borrar copias guardadas por una aplicación receptora.

En Android también se limpian copias antiguas de los plugins reconocidas por nombre dentro del almacenamiento externo privado de esta app. El original recién devuelto por la captura se elimina solo después de preparar la copia, y únicamente si su ruta corresponde al directorio privado esperado. No se recorre la galería ni directorios ajenos.

## Pruebas y límites

- npm test: 31 cliente + nueve API + cinco configuración + 46 Jasmine = **91 pruebas**.
- npm run test:e2e: **ocho pruebas web**, incluida la recomendación del curso seleccionado y el fallback seleccionable si faltan compartir y portapapeles.
- npm run security:secrets: escaneo de código público acotado a keys Google/configuraciones privadas y claves privadas.
- npm run security:audit: genera el informe y falla ante consulta inválida o avisos críticos. No oculta los avisos altos o moderados.
- npm run check:mobile y bundles: validan TypeScript, plantillas y empaquetado AOT.
- El job android compila una APK e instala/prueba controles reales; sus fixtures de Firebase son de un proyecto inexistente y Maps no tiene clave. No acredita FCM ni el mapa remoto. No usa las claves de la conversación ni publica datos del usuario.

El recorrido Android está diseñado como prueba de integración local de controles nativos. Las pruebas unitarias con adapters simulados verifican coordinación y errores, no hacen fotografías ni envíos remotos. La entrega real sigue usando los plugins. La recepción Firebase y Maps con la cuenta propia de 3.1 deben volver a comprobarse en la instalación personal después de actualizar. La confirmación manual de 3.0 permanece identificada como tal.

## Actualizar en Windows sin perder tu configuración

1. Conserva tu copia actual. Descarga el ZIP de la versión 3.1 en una carpeta nueva.
2. Copia desde tu carpeta anterior únicamente config/native.local.json y config/google-services.json a la carpeta config de la nueva copia. Son archivos propios que no vienen en el ZIP.
3. Abre PowerShell desde la carpeta que contiene package.json. Se recomienda Node 22 actualizado, Java 17 y Android 8.8.6.
4. Ejecuta npm ci y npm run configure:native. El archivo anterior de dos campos sigue siendo válido para development.
5. Ejecuta npm test. Para Playwright puedes conservar la variable CHROME_BIN apuntando al Chrome que ya utilizaste o instalar el Chromium correspondiente a la versión nueva de Playwright.
6. Inicia npm run start:api en otra terminal y abre tu emulador habitual. Ejecuta ns clean y ns run android --emulator. El runtime Android queda fijado en package.json.
7. En Dispositivo comprueba Mostrar token, un envío real con Toast, compartir texto/imagen y captura/compartir foto. Abre un curso y usa Compartir este curso. Comprueba que Maps sigue mostrando las calles y el marcador.

La APK del artefacto android-smoke-evidencias es de pruebas desconectadas: utiliza tu compilación personal con configure:native para la evaluación con Firebase y Maps.

## Publicación posterior

configure:native:release utiliza config/native.release.local.json con otra key de Maps y signingCertificateSha1 del certificado release. El script no crea ese certificado ni firma/publica una app. Las restricciones deben aplicarse en Google Cloud y comprobarse con la firma real de la APK. No se cambió ninguna configuración de las cuentas Google del usuario desde esta revisión.

Consulta [SEGURIDAD-DEPENDENCIAS.md](SEGURIDAD-DEPENDENCIAS.md) para el inventario, las versiones y los avisos pendientes. Una futura migración de Angular/NativeScript se tratará como una actualización de plataforma, no como una corrección automática de npm.

La APK automatizada usa el paquete separado org.aulamovil.catalogo.smoke. El script exige AULA_ANDROID_SMOKE=1, un emulador y el package id correcto comprobado con apkanalyzer antes de instalar o limpiar datos. No instala ni limpia la aplicación personal org.aulamovil.catalogo.

## Resultado final de la automatización

La [ejecución de GitHub Actions](https://github.com/jezmishph-design/aula-movil-angular/actions/runs/50412610224) aprobó tanto check como android. La APK se compiló y el recorrido UIAutomator/adb terminó correctamente, incluida una captura real de la cámara emulada y la apertura del menú para compartir esa foto. El artefacto android-smoke-evidencias permite revisar la evidencia; reportes-validacion contiene los informes de pruebas y audit. La recepción remota de Firebase y Maps con la cuenta personal conserva la comprobación manual diferenciada descrita arriba.
