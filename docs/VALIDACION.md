# Validación efectuada

Fecha: 13 de diciembre de 2026.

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
| Recursos propios | Presentes | PNG en cinco densidades Android y tres escalas iOS, con imageset y referencias res:// |
| `git diff --check` | Correcto | Sin problemas de espacios en los cambios |

La versión web produjo 283.27 kB iniciales sin comprimir (78.10 kB estimados en transferencia) y un chunk lazy de 28.86 kB. Estos tamaños describen esta compilación y pueden variar con otras herramientas.

## Comprobaciones pendientes

No se dispuso de Android SDK, Xcode, emuladores ni dispositivos para compilar y ejecutar una aplicación nativa. El empaquetado y el chequeo Angular no prueban la ejecución de RadSideDrawer, la carga visual del ícono, los controles nativos ni la persistencia en un dispositivo real.

La revisión visual e interacción en navegador no pudo completarse en este entorno. La compilación web pasó, pero no se presenta como prueba de navegación en pantalla.

Seguir el guion de DEMO.md para verificar manualmente: apertura/cierre del drawer, entrada a Cursos y Favoritos, navegación lista/detalle, búsqueda, estados vacíos, persistencia tras reinicio, mensaje exclusivo de Android y diferencias visuales con iOS. Registrar los resultados reales al realizarlos.

Repositorio público de entrega: https://github.com/jezmishph-design/aula-movil-angular. Las comprobaciones de compilación indicadas arriba corresponden al entorno local; el workflow de GitHub Actions permite repetirlas en el repositorio.
