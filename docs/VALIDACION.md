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

La versión web actualizada produjo 297.98 kB iniciales sin comprimir (82.64 kB estimados en transferencia) y un chunk lazy de 30.02 kB. Estos tamaños describen esta compilación y pueden variar con otras herramientas.

## Comprobaciones pendientes

En el entorno de validación automática se comprobaron las plantillas y se empaquetó el código de las dos plataformas; no se ejecutó un emulador ni se generó una aplicación iOS. El empaquetado y el chequeo Angular no prueban la ejecución de RadSideDrawer, la carga visual del ícono, los controles nativos ni la persistencia en un dispositivo real.

En una prueba local del usuario, la versión anterior llegó a instalarse en el emulador experimental sdk_gphone16k_x86_64 y falló al cargar libNativeScript.so. El registro mostraba páginas de 16384 bytes y UnsatisfiedLinkError. Se documentó la prueba con una imagen estándar de 4 KB (4096 bytes). Su ejecución y el recorrido completo de esta versión con contenido siguen pendientes de confirmación.

La revisión visual e interacción en navegador no pudo completarse en este entorno. La compilación web pasó, pero no se presenta como prueba de navegación en pantalla.

Seguir el guion de DEMO.md para verificar manualmente: apertura/cierre del drawer, entrada a Cursos y Favoritos, navegación lista/detalle, búsqueda, estados vacíos, persistencia tras reinicio, mensaje exclusivo de Android y diferencias visuales con iOS. Registrar los resultados reales al realizarlos.

Repositorio público de entrega: https://github.com/jezmishph-design/aula-movil-angular. Las comprobaciones de compilación indicadas arriba corresponden al entorno local; el workflow de GitHub Actions permite repetirlas en el repositorio.
