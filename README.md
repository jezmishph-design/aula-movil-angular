# Aula Móvil — Aprende, explora y guarda

Aplicación académica con Angular y NativeScript: catálogo de cursos con búsqueda, detalle, favoritos, talleres aleatorios y notas de aprendizaje. La versión móvil implementa formularios, listas interactivas, gestos, animaciones, imágenes y un splash Android propio.

**URL del repositorio para entregar:** https://github.com/jezmishph-design/aula-movil-angular

El repositorio es público. [Guía de entrega y actualización en Windows](docs/ENTREGA_FINAL.md) · [Demostración de los diez puntos](docs/DEMO.md) · [Validación real y pruebas pendientes](docs/VALIDACION.md).

## Los diez requisitos de esta actividad

La evidencia principal se encuentra en la aplicación **NativeScript para Android**. La web es una aplicación complementaria; sus botones y HTML no sustituyen los controles nativos pedidos por la consigna.

| N.º | Requisito | Implementación y archivo |
|---|---|---|
| 1 | Búsqueda con ListView y plantilla anidada con FlexboxLayout | [course-list.component.html](src/app/cursos/course-list.component.html): SearchBar y ListView con ng-template; cada fila tiene un FlexboxLayout vertical y otro horizontal |
| 2 | Tap en un elemento que navegue al detalle con RouterExtensions.navigate | [course-list.component.ts](src/app/cursos/course-list.component.ts): itemTap → onItemTap → open → router.navigate(['/cursos', id]); utiliza el índice de la colección filtrada |
| 3 | Plugin pull to refresh y nuevos elementos aleatorios | [cursos.module.ts](src/app/cursos/cursos.module.ts) registra PullToRefresh de @nativescript-community/ui-pulltorefresh; [refresh](src/app/cursos/course-list.component.ts) agrega un taller y finaliza el indicador en finally; [banco de prácticas](shared/practice-courses.data.ts) |
| 4 | Diálogo action que modifica un atributo del objeto | Botón Cambiar categoría → chooseCategory → action; [CatalogService.updateCategory](shared/catalog.service.ts) modifica course.category y actualiza los resultados visibles. Cancelar no modifica el curso |
| 5 | Toast informativo | [CourseFeedbackService](src/app/cursos/course-feedback.service.ts) usa Toasty para confirmar favoritos, actualización, categoría y notas |
| 6 | Two way binding [()] | SearchBar con [(ngModel)]="query" y TextView del detalle con [(ngModel)]="note" |
| 7 | Validador personalizado mediante directiva Angular | [LearningNoteDirective](shared/learning-note.directive.ts), registrada en NG_VALIDATORS con multi:true; valida de 5 a 160 caracteres después de trim. El detalle muestra errores y desactiva Guardar |
| 8 | Botón o ícono con detección de gestos | Estrella del listado con (longPress)="favorite(course, $event)". Hay también un botón de favorito como alternativa |
| 9 | Animaciones en un ícono o botón | [CourseFeedbackService](src/app/cursos/course-feedback.service.ts): giro de 360° durante 1 segundo y luego pulso de escala 1 → 1.2 → 1 durante 0.5 segundos; restaura rotación y escala al terminar o cancelar. La web reproduce ambos efectos al agregar un favorito y respeta reducir movimiento |
| 10 | Splash Android personalizado | [splash_screen.xml](App_Resources/Android/src/main/res/drawable-nodpi/splash_screen.xml), [libro vectorial propio](App_Resources/Android/src/main/res/drawable/aula_splash_logo.xml), fondo azul y [tema Android 12+](App_Resources/Android/src/main/res/values-v31/styles.xml) |

Imágenes: el ícono catalog_icon se muestra en bienvenida, drawer, listado y detalle. El splash es la pantalla de arranque nativa; Home es una pantalla de bienvenida posterior.

## Ejecutar Android

Base conservada: Angular 18.0.7, NativeScript Core/Android 8.8.6, NativeScript CLI 8.8.2. Requiere Node.js 22, npm, Java 17, Android SDK y un dispositivo/emulador. Consulta la [configuración oficial](https://docs.nativescript.org/setup/).

```bash
npm ci
npm install -g nativescript@8.8.2
ns doctor
ns platform add android@8.8.6
ns run android --emulator
```

El comando platform add se necesita cuando la copia todavía no tiene plataforma Android. Los plugins están fijados en package.json y package-lock.json: no se requiere instalarlos por separado.

Para esta base 8.8 utiliza un emulador estándar de **4 KB**, por ejemplo API 35 con Google APIs, x86_64. Evita la imagen denominada Experimental 16 KB Page Size para esta prueba. Con el emulador de prueba conectado:

```bash
adb shell getconf PAGE_SIZE
```

Debe devolver `4096`. El entorno anterior sdk_gphone16k_x86_64 de `16384` había fallado al cargar libNativeScript.so. Esta entrega no acredita compatibilidad con páginas de 16 KB; [NativeScript incorporó ese soporte en 8.9](https://blog.nativescript.org/nativescript-8-9-announcement/).

Desde la bienvenida pulsa **Abrir catálogo**. Toca el texto o el área libre de un curso para abrir su detalle; los botones de la fila realizan sus propias acciones. Para comprobar el splash cierra completamente la aplicación y vuelve a abrirla desde su ícono: la recarga de desarrollo no reproduce un inicio en frío.

## Ejecutar web

```bash
npm ci
npm run start:web
```

Abrir http://localhost:4200. La web comparte catálogo, búsqueda, notas, categorías y favoritos. Incluye un botón para agregar talleres y un selector de categorías; no se presenta como prueba del plugin nativo, de longPress ni del splash Android.

```bash
npm run build:web
```

Salida: dist/web/browser. El servidor debe devolver index.html para las rutas de la aplicación, como /cursos/2.

## Comprobar el código

```bash
npm test
npm run check:mobile
npm run build:web
npm run bundle:android
npm run bundle:ios
```

Las pruebas verifican búsqueda, favoritos y persistencia, nuevos IDs, cambios de categoría, notas y validez de un FormControl con la directiva personalizada. check:mobile usa strictTemplates. Los comandos bundle empaquetan JavaScript/CSS con AOT; **no compilan APK, no ejecutan controles nativos y no reemplazan una prueba en dispositivo**. Los resultados y su alcance están en [VALIDACION.md](docs/VALIDACION.md).

Para iOS se requiere macOS y Xcode: ns platform add ios@8.8.2 y npm run ios. La ejecución iOS no forma parte de la verificación de esta entrega.

## Datos y comportamiento

- Seis cursos iniciales, con objetivo y tres lecciones cada uno; 18 explicaciones con ejemplo y actividad.
- Cada actualización elige al azar uno de tres talleres locales, le asigna un ID único y lo agrega al principio. Los talleres pueden repetir tema con distinto número de práctica. No requiere servicio externo ni conexión.
- La actualización limpia el filtro para mostrar el taller agregado; una búsqueda sin coincidencias muestra un mensaje.
- La categoría cambia en el objeto compartido y se ve al abrir detalle o favoritos. Si deja de coincidir con la búsqueda, desaparece del resultado filtrado.
- Las notas, categorías editadas y talleres generados duran durante la sesión. No se presentan como datos sincronizados ni persistentes.
- Los favoritos de los seis cursos iniciales persisten en ApplicationSettings (móvil) o localStorage (web). Los favoritos de talleres generados duran durante esa sesión; se descartan al reiniciar, porque esos talleres ya no existen.
- Los ejemplos de las lecciones son texto didáctico. No hay videos, pagos, inscripción ni seguimiento de progreso.

## Organización y elaboración

| Ubicación | Responsabilidad |
|---|---|
| src/app/cursos/ | Lista nativa, detalle, favoritos, feedback, módulo y rutas |
| shared/ | Modelo, datos, servicio y directiva de validación compartidos |
| web/src/ | Angular para navegador, con sus propios controles HTML |
| App_Resources/ | Recursos Android/iOS y personalización del splash Android |
| tests/ | Pruebas de comportamiento del catálogo y validación |
| docs/ | Entrega, demostración, fuentes y decisiones |

El shell procede de **@nativescript/template-drawer-navigation-ng 8.8.0** del [repositorio oficial de plantillas](https://github.com/NativeScript/nativescript-app-templates), relacionado con [template-drawer-navigation-ng](https://github.com/NativeScript/template-drawer-navigation-ng). Se conservan el drawer, los módulos y archivos originales en docs/template-base, con sus huellas en [template-origin.json](docs/template-origin.json). La entrada Search ahora redirige a la búsqueda funcional de cursos.

Se mantiene el trabajo del módulo anterior: CursosModule lazy, CursosRoutingModule, tres componentes propios, servicio global mediante DI, ngFor en favoritos/lecciones, CSS Android/iOS por nombre, catalog_icon y asignación protegida por isAndroid. Las nuevas interacciones y sus decisiones se explican en [APRENDIZAJE.md](docs/APRENDIZAJE.md).

Fuentes primarias: [plugin PullToRefresh](https://github.com/nativescript-community/ui-pulltorefresh), [Toasty](https://github.com/triniwiz/plugins/tree/master/packages/nativescript-toasty), [ListView](https://docs.nativescript.org/ui/list-view), [diálogos](https://docs.nativescript.org/ui/dialogs), [validación Angular](https://angular.dev/guide/forms/form-validation), [splash Android](https://developer.android.com/develop/ui/views/launch/splash-screen). [Fuentes del contenido didáctico](docs/FUENTES_CONTENIDO.md).

Licencia Apache-2.0. Consulta LICENSE y NOTICE.
