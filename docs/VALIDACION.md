# Validación efectuada

Fecha de actualización: 14 de diciembre de 2026.

Esta revisión incluye el contenido de los seis cursos y las nuevas pantallas de lectura.

| Comprobación | Resultado | Alcance |
|---|---|---|
| `npm test` | 7 pruebas aprobadas, 0 fallidas | Búsqueda, IDs, favoritos, observadores, persistencia, datos corruptos y singleton por DI |
| `npm run check:mobile` | Correcto, sin errores | TypeScript y plantillas Angular móviles con strictTemplates |
| `npm run build:web` | Correcto | Compilación de producción; feature Cursos emitido en chunk lazy |
| `npm run bundle:android` | Correcto, Webpack 5.94.0 | Empaquetado JS/CSS/AOT, sin compilar APK |
| `npm run bundle:ios` | Correcto, Webpack 5.94.0 | Empaquetado JS/CSS/AOT, sin compilar app iOS |
| CSS Android | Confirmado en resolución y bundle | courses.css → courses.android.css; radio 6 y estilos comunes incluidos |
| CSS iOS | Confirmado en resolución y bundle | courses.css → courses.ios.css; radio 18 y estilos comunes incluidos |
| Referencias a plantillas y estilos | Correctas | Existen los archivos referenciados por los componentes |
| Contenido didáctico | Comprobado | 6 cursos, 18 lecciones y campos de objetivo, explicación, ejemplo y actividad completos |
| Recursos propios | Presentes | PNG en cinco densidades Android y tres escalas iOS, con imageset y referencias res:// |
| `git diff --check` | Correcto | Sin problemas de espacios en los cambios |
| Funcionamiento web | Confirmado por el usuario el 14/12/2026 | Prueba manual en su navegador, reportada en la conversación |
| Funcionamiento Android | Confirmado por el usuario el 14/12/2026 | Prueba manual móvil, reportada tras las instrucciones de ejecución en emulador |

La versión web actualizada produjo 297.98 kB iniciales sin comprimir (82.64 kB estimados en transferencia) y un chunk lazy de 30.02 kB. Estos tamaños describen esta compilación y pueden variar con otras herramientas.

## Comprobación manual y alcance

El usuario confirmó el funcionamiento de la versión web y, posteriormente, de la versión móvil Android el 14 de diciembre de 2026. Estos resultados proceden de sus pruebas manuales y su confirmación en la conversación; las comprobaciones de la tabla anterior identifican por separado el trabajo automático.

En la prueba Android anterior se había registrado un cierre al cargar libNativeScript.so en el emulador experimental sdk_gphone16k_x86_64, con páginas de 16384 bytes y UnsatisfiedLinkError. Se documentó la prueba con una imagen estándar de 4 KB (4096 bytes). La confirmación funcional posterior permite cerrar la comprobación manual de Android, sin acreditar compatibilidad de esta base 8.8 con dispositivos de 16 KB.

El guion de DEMO.md permite repetir la revisión de catálogo, contenido, búsqueda, menú lateral y favoritos, así como registrar capturas o video reales para la evaluación por pares.

## Ejecución pendiente en iOS

Se validaron las plantillas y el empaquetado AOT de iOS, pero la ejecución nativa requiere una Mac con Xcode y un simulador o dispositivo. Esa ejecución y la comparación visual en iOS permanecen pendientes.

Repositorio público de entrega: https://github.com/jezmishph-design/aula-movil-angular. Las comprobaciones de compilación indicadas arriba corresponden al entorno local; el workflow de GitHub Actions permite repetirlas en el repositorio.
