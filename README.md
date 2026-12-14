# Aula Móvil — Angular + NativeScript

Proyecto académico: catálogo de seis cursos con búsqueda, objetivo de aprendizaje, temario, 18 lecciones breves y favoritos. Conviven una aplicación móvil nativa para Android/iOS y una aplicación web Angular. Comparten modelos, catálogo y servicio de negocio; cada plataforma mantiene sus propios controles y plantillas.

## Entrega

**URL del repositorio para entregar:** [https://github.com/jezmishph-design/aula-movil-angular](https://github.com/jezmishph-design/aula-movil-angular).

El código es público para la revisión por pares. La tabla siguiente relaciona los diez requisitos con sus archivos. El ZIP y una URL de una página web no sustituyen la dirección del repositorio.

## Origen de la plantilla

La consigna referencia [template-drawer-navigation-ng](https://github.com/NativeScript/template-drawer-navigation-ng). Este proyecto parte de su plantilla oficial distribuida como **@nativescript/template-drawer-navigation-ng 8.8.0**, cuyo `package.json` identifica el repositorio [NativeScript/nativescript-app-templates](https://github.com/NativeScript/nativescript-app-templates).

Se importaron el drawer `RadSideDrawer`, `page-router-outlet`, los cinco features originales (`home`, `browse`, `search`, `featured`, `settings`), sus módulos y sus módulos de rutas. El drawer se amplió con **Mis cursos** y **Mis favoritos**. Los features originales de demostración se conservan para comprobar la procedencia; la funcionalidad nueva está en `cursos`.

- [Origen, versión y huellas de los archivos originales](docs/template-origin.json).
- [Archivos principales sin modificar de la plantilla](docs/template-base/).
- [Cambios y decisiones](docs/APRENDIZAJE.md).
- [Guía de la entrega final y actualización de tu copia](docs/ENTREGA_FINAL.md).

Se usa Angular 18.0.7 y NativeScript Core 8.8.6 para mantener la generación de módulos de la plantilla 8.8.0. Las versiones y dependencias transitivas quedan fijadas en `package-lock.json`. Es una base académica; no se afirma que sean las últimas versiones del ecosistema.

## Comprobar los diez requisitos

| N.º | Requisito | Evidencia principal |
|---|---|---|
| 1 | Basado en la plantilla drawer con features modularizados | [`src/app/app-routing.module.ts`](src/app/app-routing.module.ts), [`app.module.ts`](src/app/app.module.ts), `docs/template-base/` y `docs/template-origin.json` |
| 2 | Al menos dos componentes nuevos | [`course-list.component.ts`](src/app/cursos/course-list.component.ts), [`course-detail.component.ts`](src/app/cursos/course-detail.component.ts) y [`favorites.component.ts`](src/app/cursos/favorites.component.ts) |
| 3 | Nuevo módulo de funcionalidad | [`CursosModule`](src/app/cursos/cursos.module.ts), cargado con `loadChildren` |
| 4 | Submódulo específico de rutas | [`CursosRoutingModule`](src/app/cursos/cursos-routing.module.ts), con rutas `''`, `favoritos` y `:id` |
| 5 | Navegación integrada al drawer existente | [`src/app/app.component.html`](src/app/app.component.html), entradas Mis cursos y Mis favoritos |
| 6 | Servicio Angular global mediante DI | [`CatalogService`](shared/catalog.service.ts), `@Injectable({ providedIn: 'root' })`, inyectado por constructor en los tres componentes |
| 7 | Vista que usa `*ngFor` | [`course-list.component.html`](src/app/cursos/course-list.component.html), tarjetas de cursos; también lecciones y favoritos |
| 8 | Sobrecarga de nombres CSS Android/iOS | [`courses.android.css`](src/app/cursos/courses.android.css) y [`courses.ios.css`](src/app/cursos/courses.ios.css), referenciados como `courses.css` |
| 9 | Ícono personalizado en App_Resources | [`catalog_icon.png` Android](App_Resources/Android/src/main/res/drawable-xhdpi/catalog_icon.png), [imageset iOS](App_Resources/iOS/Assets.xcassets/catalog_icon.imageset/Contents.json); uso real `res://catalog_icon` en drawer, inicio y detalle |
| 10 | Asignación de variable solo en Android | [`CourseListComponent.ngOnInit`](src/app/cursos/course-list.component.ts): `if (isAndroid) { this.deviceMessage = 'Experiencia para Android'; }` |

La coexistencia web/móvil se configura con `angular.json`, `web/tsconfig.app.json`, `nativescript.config.ts`, `tsconfig.json` y `webpack.config.js`. El alias `@shared/*` apunta al mismo código en las dos compilaciones.

## Instalar y ejecutar web

Requisito recomendado: Node.js 22 y npm. Con nvm puedes usar `nvm use`.

```bash
npm ci
npm run start:web
```

Abrir `http://localhost:4200`. La aplicación redirige a `/cursos`.

```bash
npm run build:web
```

Salida: `dist/web/browser`. Un servidor de producción debe devolver `index.html` para rutas de la aplicación, por ejemplo `/cursos/2`, para permitir recargas directas.

## Ejecutar móvil

Además de Node, se requieren NativeScript CLI y el entorno nativo. Sigue la [configuración oficial](https://docs.nativescript.org/setup/).

```bash
npm install -g nativescript@8.8.2
ns doctor
```

**Android:** Java/JDK y Android SDK, más un emulador o dispositivo conectado.

```bash
ns platform add android@8.8.6
npm run android
```

### Emulador Android para esta base 8.8

Para probar el runtime `@nativescript/android@8.8.6`, crea un dispositivo virtual con una imagen estándar de **4 KB** (por ejemplo, Android 15/API 35, Google APIs, x86_64). Las imágenes cuyo nombre contiene **Experimental 16 KB Page Size** corresponden a otra configuración de memoria.

Con solo el emulador de prueba conectado, comprueba:

```bash
adb shell getconf PAGE_SIZE
```

El resultado esperado para esta prueba es `4096`. `16384` identifica un entorno de 16 KB. El [soporte de páginas de 16 KB se incorporó en el motor Android de NativeScript 8.9](https://blog.nativescript.org/nativescript-8-9-announcement/); esta base conserva la generación 8.8 de la plantilla.

En un registro del emulador experimental `sdk_gphone16k_x86_64` se observó un cierre de esta aplicación con `UnsatisfiedLinkError` al cargar `libNativeScript.so` y el mensaje `empty/missing DT_HASH/DT_GNU_HASH`. El entorno de 16 KB es la causa probable a comprobar primero cambiando a una imagen de 4 KB. El 14 de diciembre de 2026, el usuario confirmó posteriormente el funcionamiento correcto de la versión web y de Android. Esta confirmación manual se registra en [VALIDACION.md](docs/VALIDACION.md); el empaquetado AOT y la ejecución se documentan por separado.

Pasos: detén el emulador de 16 KB, crea e inicia el estándar desde **Virtual Device Manager**, comprueba el tamaño de página y ejecuta desde la carpeta del proyecto:

```bash
ns run android --emulator
```

Consulta la [gestión de dispositivos virtuales](https://developer.android.com/studio/run/managing-avds) y la [documentación de tamaños de página de Android](https://developer.android.com/guide/practices/page-sizes). Para distribuir en dispositivos de 16 KB se requiere una migración y validación del runtime y de todas las bibliotecas nativas.

**iOS:** macOS, Xcode, sus herramientas de línea de comandos y un simulador o dispositivo configurado.

```bash
ns platform add ios@8.8.2
npm run ios
```

En el inicio, pulsa **Abrir catálogo**, o abre el menú y selecciona **Mis cursos**. El módulo se carga bajo demanda. Desde un curso puedes guardar un favorito y verlo en **Mis favoritos** sin perderlo al cambiar de pantalla.

## Validar

```bash
npm test
npm run check:mobile
npm run build:web
npm run bundle:android
npm run bundle:ios
```

- Las pruebas cubren búsqueda, identificadores, estado observable, persistencia, datos corruptos, errores de almacenamiento y reutilización de instancia mediante DI.
- `check:mobile` valida TypeScript y plantillas Angular.
- `bundle:android` y `bundle:ios` empaquetan JavaScript/CSS con AOT y comprueban la resolución de archivos por plataforma. No compilan, firman ni ejecutan los binarios nativos.
- El estado de validación real y las comprobaciones manuales pendientes se encuentran en [VALIDACION.md](docs/VALIDACION.md).
- [Guion breve para evaluación por pares](docs/DEMO.md).
- [Fuentes del contenido didáctico](docs/FUENTES_CONTENIDO.md).

## Organización

| Carpeta/archivo | Responsabilidad |
|---|---|
| `src/` | Aplicación NativeScript Angular basada en drawer |
| `src/app/cursos/` | Nuevo feature móvil y su ruteo |
| `web/src/` | Entrada, shell y vistas Angular para navegador |
| `shared/` | Modelos, datos y servicio compartidos |
| `App_Resources/` | Recursos y configuración nativa Android/iOS |
| `tests/` | Pruebas del servicio |
| `docs/` | Procedencia, evidencias, guion y publicación |

## Alcance

El catálogo incluye seis cursos de demostración. Cada uno presenta título, descripción, nivel, duración orientativa, objetivo y un temario de tres lecciones. Las 18 lecciones incluyen explicación, ejemplo y una actividad para realizar en el propio proyecto. Los ejemplos se muestran como texto; no se ejecutan desde la pantalla del curso. Los favoritos se guardan en `localStorage` en web y `ApplicationSettings` en móvil mediante el token `CATALOG_STORAGE`. El mismo código del servicio se reutiliza, pero cada instalación conserva sus propios datos: no existe sincronización entre dispositivos, backend, videos ni inscripción.

Los estilos comunes se importan desde `courses-common.css`. La variante Android aplica botones verdes y esquinas de 6 unidades; iOS aplica botones azules y esquinas de 18 unidades. El empaquetador elige la variante por nombre, manteniendo `styleUrls: ['./courses.css']` en el componente.

Licencia: Apache-2.0. Consulta `LICENSE` y `NOTICE`.
