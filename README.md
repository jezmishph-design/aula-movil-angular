# Aula Móvil — Capacidades nativas y pruebas automáticas

Aplicación educativa con **Angular + NativeScript, Express, SQLite y Redux mediante NgRx Store**. Conserva las funciones de la versión 2.1: consulta detalles por ID, muestra búsquedas paginadas, prueba la conexión desde Settings y conserva nombre, favoritos, notas y lecturas con su estado al reiniciar. La API limita las solicitudes y protege la creación externa de talleres.

**URL pública del repositorio para entregar:** https://github.com/jezmishph-design/aula-movil-angular

[Instalación y entrega paso a paso](docs/ENTREGA_FINAL.md) · [Configurar ngrok](docs/NGROK.md) · [Demostración de los diez criterios](docs/DEMO.md) · [Validación y límites](docs/VALIDACION.md).

## Revisión 3.1: confiabilidad, interfaz y automatización Android

Esta revisión separa conexión, permiso y token Firebase, permite reintentar desde la primera pulsación y diferencia cancelación, falta de cámara y permiso denegado. Dispositivo presenta tarjetas con títulos ajustables y mensajes junto a cada acción. El detalle del curso permite compartir una recomendación en Android y web.

Las fotos se preparan con un máximo de 1600 píxeles por lado y un JPEG de hasta 3 MiB; los temporales propios se limpian de forma diferida a partir de 24 horas, preservando la foto activa y el plazo para la app receptora. Las claves siguen siendo locales y se admiten perfiles development/release.

- `npm test`: **91 pruebas** (31 cliente, nueve API, cinco configuración y 46 Jasmine).
- `npm run test:e2e`: **ocho recorridos web** en escritorio y pantalla estrecha.
- `npm run security:audit`: informe actualizado; la consulta de esta revisión pasó de **79 a 73 avisos**, y de **cuatro a cero críticos**. Quedan **20 altos, 46 moderados y siete bajos**, documentados; no se declara un proyecto libre de vulnerabilidades.
- La [validación de 3.1 en GitHub Actions](https://github.com/jezmishph-design/aula-movil-angular/actions/runs/50412610224) aprobó la compilación de APK y el recorrido UIAutomator/adb en un emulador Android. Usa una fixture desconectada y package separado; la APK smoke no tiene cuenta Firebase ni clave Maps válidas.

[Mejoras y pasos para actualizar Windows](docs/MEJORAS-3.1.md) · [Dependencias y límites de seguridad](docs/SEGURIDAD-DEPENDENCIAS.md).

La confirmación del usuario que se describe abajo corresponde a la entrega 3.0, conservada en [entrega-verificada-3.0](https://github.com/jezmishph-design/aula-movil-angular/tree/entrega-verificada-3.0). La recepción FCM/Toast y Maps con cuenta propia deben volver a comprobarse después de instalar la revisión 3.1. El código de los SDK reales sigue presente; los puertos simulados solo se usan en pruebas unitarias.

## Última etapa: dispositivo y automatización

La versión 3.0 agrega **Menú → Dispositivo** en Android: Firebase Messaging y token FCM, Toast de mensajes entrantes, compartir texto e imagen, cámara con vista previa y compartir fotografía, y Google Maps con un marcador. Las claves propias se aplican localmente con `npm run configure:native`; consulta la **[guía completa del último proyecto](docs/PROYECTO-NATIVO.md)** antes de ejecutar Android. Ahora se requiere el archivo propio de Firebase para compilar la app nativa.

**Última consigna verificada:** el usuario configuró sus propias cuentas, ejecutó la app Android y confirmó la recepción de notificaciones con Toast, compartir texto e imágenes, cámara y compartir la fotografía. Las capturas revisadas muestran token FCM, mapa cargado y marcador. Jasmine y el XML JUnit también se comprobaron en Windows. El [registro de validación](docs/VALIDACION.md#verificación-en-windows-y-android-reportada-por-el-usuario) distingue las evidencias visuales, las confirmaciones manuales y las pruebas automáticas. La versión web incluye una página informativa de Dispositivo; los plugins se ejecutan en la app nativa.

- La entrega 3.0 utilizaba 31 pruebas de cliente, nueve de API y 11 Jasmine; la revisión 3.1 amplía la suite según la sección anterior.
- `npm run test:jasmine`: suite del reducer y presentación de notificaciones; genera y verifica `reports/karma/junit.xml`.
- `npx playwright install chromium` y `npm run test:e2e`: ocho pruebas funcionales web en escritorio y pantalla estrecha en 3.1.
- GitHub Actions ejecuta la validación; 3.1 publica `reportes-validacion` y `android-smoke-evidencias`.

[Mapa de los diez criterios de esta etapa](docs/PROYECTO-NATIVO.md#7-evidencias-para-los-diez-criterios) · [Reporte Jasmine ejecutado](docs/evidencias/karma-junit.xml).

## Evidencias de los diez requisitos de datos y Redux (etapa anterior)

| N.º | Consigna | Implementación verificable |
|---|---|---|
| 1 | Express con GET y filtro por querystring | [server/app.mjs](server/app.mjs): GET /api/courses?q=angular&page=1&pageSize=12 consulta SQLite con SQL parametrizado y devuelve resúmenes paginados. También valida el tipo y longitud de q |
| 2 | Listado con caja de texto y botón Buscar que filtre | [lista Android](src/app/cursos/course-list.component.html) y [lista web](web/src/app/cursos/course-list.component.html). Escribir no filtra ni consulta: Buscar/Enter envía el texto al servidor y muestra sus resultados |
| 3 | Variable de URL ngrok y conexión HTTP desde la app nativa | [API_CONFIG.ngrokUrl](shared/api.config.ts), editable también desde Settings. El servicio usa esa URL; Android tiene NativeScriptHttpClientModule y permiso INTERNET |
| 4 | Servicio Angular responsable de HTTP | [CourseApiService](shared/course-api.service.ts), providedIn root, usa HttpClient, HttpParams, encabezado de ngrok, timeout y validación de respuesta. Los componentes no llaman a HttpClient ni a fetch |
| 5 | Settings lee nombre persistente | [SettingsService](shared/settings.service.ts) lee aula-username. [adaptador móvil](src/app/core/native-storage.ts) usa ApplicationSettings; [adaptador web](web/src/app/app.module.ts) usa localStorage |
| 6 | Pantalla para editar y persistir el nombre | [perfil Android](src/app/settings/profile.component.ts) y [perfil web](web/src/app/settings/profile.component.ts). Validan 2–40 caracteres, guardan y confirman; Inicio observa username$ |
| 7 | Ícono para guardar favorito desde los resultados | Estrella del listado nativo y corazón del listado web; CatalogService guarda la selección y el snapshot del curso |
| 8 | Favoritos en su sección | [FavoritesComponent Android](src/app/cursos/favorites.component.ts) y [web](web/src/app/cursos/favorites.component.ts) muestran catalog.favorites, con estados vacíos |
| 9 | Leer ahora despacha action a Redux | En ambos FavoritesComponent, read(course) ejecuta store.dispatch(readNow({ course: copyCourse(course) })). [Acciones y reducer](shared/reading.store.ts) |
| 10 | Inicio lista reactivamente lo enviado mediante Store.select | [Home Android](src/app/home/home.component.ts) y [Home web](web/src/app/home/home.component.ts): store.select(selectReadingEntries), renderizado con AsyncPipe y ngFor. El reducer evita duplicados; quitar también es un action |

NgRx Store aplica el patrón Redux para Angular: acciones explícitas, reducer puro, estado inmutable y selectores. StoreModule.forRoot se registra una sola vez en cada aplicación. El listado «Leer ahora» depende del Store, sin recargas periódicas ni copias manuales del array en los componentes. Los estados se cambian mediante acciones. La E/S de persistencia está en ReadingPersistenceService, y el reducer se mantiene puro.

## Base de datos real

La API abre **server/data/catalog.sqlite**, crea las tablas de [schema.sql](server/schema.sql) y carga seis cursos iniciales desde catalog.seed.json. GET consulta la tabla courses; el listado devuelve solo resúmenes y el detalle /api/courses/:id devuelve las lecciones completas. Cada búsqueda registra query, cantidad y fecha en search_history, reteniendo las 1000 más recientes. POST /api/courses/practice crea un taller aleatorio del banco y lo guarda en SQLite. El archivo permanece al reiniciar la API.

SQLite se ejecuta en el servidor. La app nativa accede por HTTP. El nombre, URL y favoritos se guardan localmente mediante adaptadores de almacenamiento; «Leer ahora» utiliza NgRx Store y un servicio que restaura y persiste las lecturas fuera del reducer; las notas también se guardan localmente.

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

La búsqueda ignora mayúsculas y acentos, contempla título y categoría y acepta q de hasta 100 caracteres. Una q vacía devuelve la primera página del catálogo. pageSize admite de 1 a 50 elementos; el cliente utiliza 12 por página. No hay un catálogo local simulado como sustituto silencioso cuando falla HTTP: se muestra un error de conexión.

## Ejecutar web

Con la API activa, abre otra terminal en la misma carpeta:

```bash
npm run start:web
```

Abre http://localhost:4200. Inicio muestra la bienvenida y «Leer ahora». En Explorar cursos escribe y pulsa Buscar; guarda un favorito, entra a Mis favoritos, pulsa Leer ahora y vuelve a Inicio. En Settings puedes editar el nombre y la dirección de la API y pulsar Probar conexión antes de guardarla.

La URL predeterminada web es http://localhost:3000. Para usar ngrok, pega la dirección HTTPS base en Settings → Guardar dirección. Las URL web y móvil se almacenan por separado en cada instalación.

## Ejecutar Android

Se conserva NativeScript CLI 8.8.2 y Core/Android 8.8.6; Angular se actualiza a 18.2.14. Requiere Java 17, Android SDK y un emulador estándar de 4 KB, como el que funcionó en la actividad anterior.

```bash
npm run configure:native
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
| Leer ahora y su estado | NgRx Store y copia persistente local; Pendiente, En lectura y Finalizado se restauran al reiniciar |
| Notas | Copia persistente local por ID de curso |
| Categorías editadas | Cambio de presentación en memoria; una nueva consulta recupera la categoría del servidor |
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

npm test incluye 91 pruebas: 31 de cliente, nueve de API/SQLite, cinco de configuración y 46 Jasmine. Entre ellas se comprueban enlaces por ID, escritura bloqueada, persistencia de notas/lecturas, paginación, autorización y límites. Los bundles comprueban JS/CSS/AOT; no construyen APK ni ejecutan controles nativos. [VALIDACION.md](docs/VALIDACION.md) detalla qué se comprobó realmente y qué debe probarse en el emulador y con ngrok.

CORS permite por defecto http://localhost:4200 y http://127.0.0.1:4200. AULA_WEB_ORIGIN admite una lista de orígenes separada por comas si necesitas servir la web en otro dominio. PORT cambia el puerto de la API; AULA_DB_PATH cambia la ruta de SQLite. Ninguna credencial de ngrok se coloca en el código.

## Mejoras de confiabilidad y protección

- El detalle consulta la API por ID aunque se abra mediante un enlace directo o después de recargar. Una copia guardada se usa solo ante un error de conexión y con aviso visible; un 404 no se oculta con datos locales.
- FavoriteCommandsService obtiene el contenido completo antes de guardar un favorito desde el resumen. Las pulsaciones concurrentes comparten una petición. Si falla la escritura local, el favorito no cambia ni se confirma como guardado; se puede reintentar.
- Las notas y las lecturas se restauran al reiniciar. Si no se puede persistir un cambio de lectura, la sesión conserva el cambio, muestra el aviso y ofrece Reintentar guardado.
- Settings tiene Probar conexión, que comprueba /api/health en la dirección escrita sin modificar por sí sola la configuración guardada. Los mensajes distinguen desconexión, timeout, respuesta inválida, 404, 429, credenciales y error del servidor.
- La API admite 120 solicitudes por minuto/IP y 5 creaciones por minuto/IP, hasta 200 cursos. Si ya existe una base con más registros, conserva su contenido y detiene nuevas creaciones. El historial se acota a 1000 búsquedas. Los límites por IP viven en memoria por proceso y se reinician al reiniciar la API.
- Sin clave, crear talleres solo está permitido desde conexiones locales directas, sin cabeceras de proxy y con origen web permitido si existe. A través de ngrok se necesita AULA_WRITE_TOKEN en el servidor y su valor en Settings → Clave para crear talleres. La búsqueda sigue pública. Consulta NGROK.md.
- La clave se asocia a la URL base guardada y se envía únicamente en POST, nunca en búsquedas ni pruebas de conexión. Fuera de las direcciones locales de desarrollo se exige HTTPS para enviarla. No se incluye ninguna clave real en el repositorio.

Esta protección corresponde a una demostración de una sola instancia; no constituye un sistema de cuentas o roles. La ejecución de Android y el túnel personal de ngrok se comprobaron en el equipo del usuario, según el registro de validación. Cada nueva instalación utiliza su propia configuración local.

## Archivos y procedencia

- server/: API Express, esquema y semilla SQLite.
- shared/: servicios HTTP, detalle y favoritos, Settings, persistencia y acciones/reducer/selectores.
- src/app/: NativeScript Angular, módulos, drawer, Home, Settings y cursos.
- web/src/: versión web Angular con plantillas HTML propias.
- tests/: pruebas de negocio, configuración, HTTP, NgRx y API/SQLite.
- docs/: instalación, demostración, validación y evolución del aprendizaje.

El proyecto amplía la plantilla oficial @nativescript/template-drawer-navigation-ng 8.8.0. Su procedencia y huellas se mantienen en [template-origin.json](docs/template-origin.json). La [actividad anterior de interacciones](docs/MODULO_INTERACCIONES.md) y su [versión inmutable](https://github.com/jezmishph-design/aula-movil-angular/tree/d26e240af03c27ef9f17af4ab52fbc1d83b08953) quedan identificadas para distinguir las consignas.

Fuentes: [NgRx Store](https://ngrx.io/guide/store), [Express](https://expressjs.com/), [SQLite en Node.js](https://nodejs.org/api/sqlite.html), [ngrok](https://ngrok.com/docs/start), [NativeScript](https://docs.nativescript.org/), [contenido didáctico](docs/FUENTES_CONTENIDO.md).

Licencia Apache-2.0. Consulta LICENSE y NOTICE.
