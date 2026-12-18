# Dependencias y configuración — revisión 3.1

Esta revisión mantiene la familia Angular 18 / NativeScript Core y Android 8.8 de la entrega comprobada. Actualiza versiones compatibles y verifica las sustituciones transitivas con pruebas, builds AOT y el servidor web de desarrollo. No ejecuta `npm audit fix --force`.

## Resultado de npm audit

| Severidad | Antes (3.0) | Después (3.1) |
|---|---:|---:|
| Crítica | 4 | 0 |
| Alta | 25 | 20 |
| Moderada | 47 | 46 |
| Baja | 3 | 7 |
| Total de paquetes señalados | 79 | 73 |

Son avisos de paquetes y sus cadenas de dependencia, no un recuento de vulnerabilidades explotadas. La distribución cambia cuando se actualiza el árbol; estos resultados corresponden al lockfile de esta revisión y al registro consultado el 18 de diciembre de 2026. No se ha realizado una evaluación individual de explotabilidad. No se declara ausencia de riesgos ni aptitud de producción.

### Cambios verificados

- Angular runtime/compiler: 18.0.7 → 18.2.14. CLI, build-angular y ngtools: 18.2.21.
- NativeScript webpack: 5.0.22 → 5.0.43. Webpack: 5.114.1.
- Playwright: 1.49.1 → 1.66.1.
- Runtime Android fijado en devDependencies: 8.8.6. Node 22 recomendado en .nvmrc y CI; Java 17 para Android.
- Overrides explícitos: tar 8.1.10, piscina 5.4.0, vite 6.4.6 y websocket-driver 0.8.3. Estos sustituyen los cuatro paquetes que aparecían con avisos críticos. Implican cambios mayores transitivos, por lo que se comprueba también el dev server Angular y no solo la producción web.

El servidor dev actualizado respondió correctamente a `/`, `/main.js` y `/cursos`. Las pruebas de cliente/API, Jasmine, Playwright y bundles se repiten contra este árbol. La compilación real Android y el recorrido UI se ejecutan además en GitHub Actions.

### Avisos pendientes

El informe todavía incluye Angular 18 y herramientas de su ecosistema, NativeScript Core/webpack, NgRx, Karma y paquetes transitivos. Algunos avisos afectan a herramientas de desarrollo; otros señalan bibliotecas incluidas en el cliente. No se considera que todos sean solo de desarrollo ni que las pruebas funcionales corrijan esos problemas.

La siguiente migración de framework debe escoger conjuntamente Angular, NativeScript Angular, Core/runtime, NgRx, TypeScript y plugins compatibles. Debe realizarse como una actualización de plataforma con sus propias pruebas Android/FCM/Maps; esta revisión no declara esa migración completada. Se conserva la entrega funcional en la rama `entrega-verificada-3.0`.

Ejecutar `npm run security:audit` regenera `reports/security/npm-audit.json`. La política CI falla si la consulta no produce un informe válido o vuelve a haber avisos críticos; los avisos altos/moderados/bajos siguen visibles en el artefacto. No se ocultan con un reporte manipulado ni se ignora un fallo del registro.

## Claves y perfiles

- `npm run configure:native` utiliza `config/native.local.json` para desarrollo y sigue aceptando el archivo anterior de dos campos.
- `npm run configure:native:release` utiliza `config/native.release.local.json` y exige el campo signingCertificateSha1. Utiliza una key de Maps separada para publicación y restringida a paquete/certificado/API en Google Cloud. El script comprueba el formato; no puede comprobar por sí solo las restricciones de la consola ni la firma de una APK futura.
- No se ha generado una clave de firma release ni se ha publicado la app en una tienda. Una APK de distribución debe firmarse con el certificado correspondiente y verificar su SHA-1 antes de publicarse.
- Los archivos locales y los recursos generados están excluidos de Git. `npm run security:secrets` revisa código público, incluidas altas nuevas, buscando claves Google y claves privadas; en ZIP usa una exploración que excluye los archivos de configuración locales conocidos. Es una comprobación acotada, no un detector universal de secretos.
- Las API keys Android se incluyen en la APK. Las restricciones de paquete, huella y API siguen siendo necesarias. No confundir la key de Maps con una clave de servidor o el token FCM.

El CI usa una fixture propia de un proyecto inexistente, sin claves válidas ni cuentas personales. Desactiva inicialización remota de FCM y Analytics y deja Maps sin key. Su APK smoke solo sirve para la compilación y los controles nativos locales; nunca acredita una notificación real o un mapa autorizado y no debe usarse como entrega funcional al evaluador.

## Fuentes

- https://angular.dev/reference/releases
- https://developers.google.com/maps/api-security-best-practices
- https://firebase.google.com/docs/cloud-messaging/manage-tokens
- https://docs.npmjs.com/cli/v11/commands/npm-audit

La APK automatizada usa el paquete separado org.aulamovil.catalogo.smoke. El script exige AULA_ANDROID_SMOKE=1, un emulador y el package id correcto comprobado con apkanalyzer antes de instalar o limpiar datos. No instala ni limpia la aplicación personal org.aulamovil.catalogo.
