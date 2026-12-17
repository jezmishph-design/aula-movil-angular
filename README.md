# Aula Móvil — Proyecto final: datos y estado reactivo

Aplicación educativa con **Angular + NativeScript, Express, SQLite y Redux mediante NgRx Store**. Busca cursos en una API por HTTP, guarda el nombre del usuario y la URL del catálogo, conserva favoritos y actualiza reactivamente una lista de «Leer ahora» en Inicio.

**URL pública del repositorio para entregar:** https://github.com/jezmishph-design/aula-movil-angular

[Instalación y entrega paso a paso](docs/ENTREGA_FINAL.md) · [Configurar ngrok](docs/NGROK.md) · [Demostración de los diez criterios](docs/DEMO.md) · [Validación y límites](docs/VALIDACION.md).

## Evidencias de los diez requisitos

| N.º | Consigna | Implementación verificable |
|---|---|---|
| 1 | Express con GET y filtro por querystring | [server/app.mjs](server/app.mjs): GET /api/courses?q=angular consulta SQLite con SQL parametrizado. También valida el tipo y longitud de q |
| 2 | Listado con caja de texto y botón Buscar que filtre | [lista Android](src/app/cursos/course-list.component.html) y [lista web](web/src/app/cursos/course-list.component.html). Escribir no filtra ni consulta: Buscar/Enter envía el texto al servidor y muestra sus resultados |
| 3 | Variable de URL ngrok y conexión HTTP desde la app nativa | [API_CONFIG.ngrokUrl](shared/api.config.ts), editable también desde Settings. El servicio usa esa URL; Android tiene NativeScriptHttpClientModule y permiso INTERNET |
| 4 | Servicio Angular responsable de HTTP | [CourseApiService](shared/course-api.service.ts), providedIn root, usa HttpClient, HttpParams, encabezado de ngrok, timeout y validación de respuesta. Los componentes no llaman a HttpClient ni a fetch |
| 5 | Settings lee nombre persistente | [SettingsService](shared/settings.service.ts) lee aula-username. [adaptador móvil](src/app/core/native-storage.ts) usa ApplicationSettings; [adaptador web](web/src/app/app.module.ts) usa localStorage |
| 6 | Pantalla para editar y persistir el nombre | [perfil Android](src/app/settings/profile.component.ts) y [perfil web](web/src/app/settings/profile.component.ts). Validan 2–40 caracteres, guardan y confirman; Inicio observa username$ |
| 7 | Ícono para guardar favorito desde los resultados | Estrella del listado nativo y corazón del listado web; CatalogService guarda la selección y el snapshot del curso |
| 8 | Favoritos en su sección | [FavoritesComponent Android](src/app/cursos/favorites.component.ts) y [web](web/src/app/cursos/favorites.component.ts) muestran catalog.favorites, con estados vacíos |
| 9 | Leer ahora despacha action a Redux | En ambos FavoritesComponent, read(course) ejecuta store.dispatch(readNow({ course: copyCourse(course) })). [Acciones y reducer](shared/reading.store.ts) |
| 10 | Inicio lista reactivamente lo enviado mediante Store.select | [Home Android](src/app/home/home.component.ts) y [Home web](web/src/app/home/home.component.ts): store.select(selectReadingCourses), renderizado con AsyncPipe y ngFor. El reducer evita duplicados; quitar también es un action |

NgRx Store aplica el patrón Redux para Angular: acciones explícitas, reducer puro, estado inmutable y selectores. StoreModule.forRoot se registra una sola vez en cada aplicación. El listado «Leer ahora» depende del Store, sin recargas periódicas ni copias manuales del array en los componentes.

## Base de datos real

La API abre **server/data/catalog.sqlite**, crea las tablas de [schema.sql](server/schema.sql) y carga seis cursos iniciales desde catalog.seed.json. GET consulta la tabla courses; cada búsqueda registra query, cantidad y fecha en search_history. POST /api/courses/practice crea un taller aleatorio del banco y lo guarda en SQLite. El archivo permanece al reiniciar la API.

SQLite se ejecuta en el servidor. La app nativa accede por HTTP. El nombre, URL y favoritos se guardan localmente mediante adaptadores de almacenamiento; «Leer ahora» se mantiene en memoria en el Store durante la sesión.

Se usa node:sqlite, incluido en Node.js **22.13 o superior**. Se recomienda Node 22 LTS actualizado para mantener la base Angular/NativeScript del curso. No se requiere instalar un motor de base de datos externo. El archivo SQLite se crea al ejecutar la API y se excluye de Git.

## Ejecutar la API

Desde la carpeta de package.json:

```bash
npm ci
npm run start:api
```

Mantén esa terminal abierta. Comprueba en un navegador:

- http://localhost:3000/api/health → estado de la API y SQLite.
- http://localhost:3000/api/courses?q=angular → resultados filtrados.
- http://localhost:3000/api/stats → cantidad de cursos y búsquedas persistidas.

La búsqueda ignora mayúsculas y acentos, contempla título y categoría y acepta q de hasta 100 caracteres. Una q vacía devuelve todos los cursos. No hay un catálogo local simulado como sustituto silencioso cuando falla HTTP: se muestra un error de conexión.

## Ejecutar web

Con la API activa, abre otra terminal en la misma carpeta:

```bash
npm run start:web
```

Abre http://localhost:4200. Inicio muestra la bienvenida y «Leer ahora». En Explorar cursos escribe y pulsa Buscar; guarda un favorito, entra a Mis favoritos, pulsa Leer ahora y vuelve a Inicio. En Settings puedes editar el nombre y la dirección de la API.

La URL predeterminada web es http://localhost:3000. Para usar ngrok, pega la dirección HTTPS base en Settings → Guardar dirección. Las URL web y móvil se almacenan por separado en cada instalación.

## Ejecutar Android

Se conserva NativeScript CLI 8.8.2, Core/Android 8.8.6 y Angular 18.0.7. Requiere Java 17, Android SDK y un emulador estándar de 4 KB, como el que funcionó en la actividad anterior.

```bash
ns doctor android
ns platform add android@8.8.6
ns run android --emulator
```

platform add se necesita en una copia que todavía no tiene la plataforma. La API debe seguir funcionando en otra terminal. Para el emulador Android, el valor predeterminado http://10.0.2.2:3000 apunta al equipo anfitrión. Para un teléfono real utiliza la URL HTTPS de ngrok según [esta guía](docs/NGROK.md).

Comprueba adb shell getconf PAGE_SIZE → 4096. Esta base 8.8 no está acreditada para páginas de 16 KB. El archivo network_security_config.xml permite HTTP únicamente para 10.0.2.2, localhost y 127.0.0.1; la conexión de ngrok debe ser HTTPS.

## Qué se conserva y qué persiste

| Dato o función | Ubicación y duración |
|---|---|
| Nombre y URL de API | ApplicationSettings en nativo / localStorage en web; sobreviven al cierre |
| Favoritos, incluidos cursos recuperados por HTTP | Snapshot local persistente; admite migración del formato anterior de IDs |
| Cursos y nuevos talleres | SQLite de la API; sobreviven al reinicio del servidor |
| Historial de búsquedas | Tabla search_history de SQLite |
| Leer ahora | NgRx Store en memoria; se reinicia al cerrar/recargar la aplicación |
| Notas y categorías editadas | En memoria durante la sesión; una nueva consulta recupera la categoría del servidor |
| Animaciones | Giro de 1 s y pulso de 0.5 s en favoritos; web respeta reducir movimiento |
| Splash y bienvenida Android | Splash con libro y fondo azul; después Inicio con saludo y lecturas |

El pull to refresh y el botón Agregar taller ahora crean el registro en la API, en vez de agregarlo solamente al array local. Los tiempos de cursos son orientativos; el contenido es texto didáctico, no una plataforma de inscripción, videos ni certificación.

## Verificar

```bash
npm test
npm run check:mobile
npm run build:web
npm run bundle:android
npm run bundle:ios
```

npm test incluye pruebas de cliente y de API/SQLite. Los bundles comprueban JS/CSS/AOT; no construyen APK ni ejecutan controles nativos. [VALIDACION.md](docs/VALIDACION.md) detalla qué se comprobó realmente y qué debe probarse en el emulador y con ngrok.

CORS permite por defecto http://localhost:4200 y http://127.0.0.1:4200. AULA_WEB_ORIGIN admite una lista de orígenes separada por comas si necesitas servir la web en otro dominio. PORT cambia el puerto de la API; AULA_DB_PATH cambia la ruta de SQLite. Ninguna credencial de ngrok se coloca en el código.

## Archivos y procedencia

- server/: API Express, esquema y semilla SQLite.
- shared/: servicio HTTP, Settings, modelo, catálogo y acciones/reducer/selectores.
- src/app/: NativeScript Angular, módulos, drawer, Home, Settings y cursos.
- web/src/: versión web Angular con plantillas HTML propias.
- tests/: pruebas de negocio, configuración, HTTP, NgRx y API/SQLite.
- docs/: instalación, demostración, validación y evolución del aprendizaje.

El proyecto amplía la plantilla oficial @nativescript/template-drawer-navigation-ng 8.8.0. Su procedencia y huellas se mantienen en [template-origin.json](docs/template-origin.json). La [actividad anterior de interacciones](docs/MODULO_INTERACCIONES.md) y su [versión inmutable](https://github.com/jezmishph-design/aula-movil-angular/tree/d26e240af03c27ef9f17af4ab52fbc1d83b08953) quedan identificadas para distinguir las consignas.

Fuentes: [NgRx Store](https://ngrx.io/guide/store), [Express](https://expressjs.com/), [SQLite en Node.js](https://nodejs.org/api/sqlite.html), [ngrok](https://ngrok.com/docs/start), [NativeScript](https://docs.nativescript.org/), [contenido didáctico](docs/FUENTES_CONTENIDO.md).

Licencia Apache-2.0. Consulta LICENSE y NOTICE.
