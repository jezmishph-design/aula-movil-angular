# Decisiones y evidencias de aprendizaje

## Qué procede de la plantilla

El shell utiliza RadSideDrawer, las directivas tkDrawerContent y tkMainContent, RouterExtensions y page-router-outlet. Se conservan los módulos de la plantilla; la ruta Search redirige ahora a la búsqueda de cursos. Los originales de los cuatro archivos principales están en template-base para compararlos con src/app.

## Qué se elaboró para la actividad

1. Se agregó CursosModule, con tres componentes que tienen responsabilidades concretas: buscar/listar, mostrar detalle y consultar favoritos.
2. Se creó CursosRoutingModule. La ruta literal `favoritos` precede a `:id` para que no sea interpretada como un identificador.
3. Se añadieron entradas al drawer existente, sin crear otro menú móvil. El detalle de un curso mantiene seleccionada la entrada Mis cursos.
4. CatalogService concentra datos, búsqueda y favoritos. Se usa providedIn root y no se vuelve a registrar en los módulos lazy. Así, todos los componentes de la misma aplicación comparten una instancia.
5. Los favoritos se exponen mediante BehaviorSubject y una interfaz de almacenamiento. El inyector raíz suministra un adaptador nativo o uno web; el servicio no importa controles nativos ni objetos del navegador.
6. Las vistas de favoritos y lecciones usan ngFor. El catálogo móvil usa ahora ListView con una plantilla FlexboxLayout para cumplir la nueva consigna; la lista web conserva ngFor y trackById.
7. Se añadieron variantes CSS con el mismo nombre base, cursos.android.css y cursos.ios.css, conservando la referencia courses.css. El archivo común evita duplicar el diseño compartido. La configuración de Webpack procesa sus imports.
8. Se dibujó catalog_icon, un libro claro con fondo verde y círculo dorado. Está rasterizado para densidades Android y escalas 1x, 2x y 3x de iOS. Se muestra con res://catalog_icon. No sustituye el ícono de lanzamiento original.
9. CourseListComponent asigna el texto Android solamente dentro de if(isAndroid). La vista muestra el mensaje para que sea verificable; en iOS conserva el valor inicial.
10. Se configuró una aplicación Angular web junto a la móvil. Se comparte la lógica de negocio, no los controles visuales: NativeScript emplea Label/StackLayout/Button y web emplea HTML semántico.

## Manejo de casos no ideales

Una búsqueda vacía devuelve todos los cursos; una búsqueda sin coincidencias muestra un estado vacío. Un identificador inválido muestra una explicación y permite volver. Los favoritos no admiten IDs inexistentes ni duplicados. Si el almacenamiento está bloqueado o corrupto, la aplicación puede continuar con estado en memoria. Las suscripciones a rutas y eventos se liberan al destruir los componentes.

## Fuentes primarias

- Plantilla indicada en la consigna: https://github.com/NativeScript/template-drawer-navigation-ng
- Repositorio oficial de plantillas: https://github.com/NativeScript/nativescript-app-templates
- Paquete oficial utilizado: https://www.npmjs.com/package/@nativescript/template-drawer-navigation-ng/v/8.8.0
- Estilos por plataforma: https://docs.nativescript.org/guide/styling
- Documentación de NativeScript Angular: https://docs.nativescript.org/guide/angular/

La procedencia efectiva se respalda con el paquete descargado y sus huellas en template-origin.json. Los enlaces históricos pueden cambiar; el código base guardado permite revisar las decisiones sin depender de esos enlaces.

## Contenido de la entrega final

El modelo CourseLesson organiza título, explicación, ejemplo y actividad. Course incorpora un objetivo y una colección tipada de lecciones. Se desarrollaron tres lecciones para cada uno de los seis cursos. Los identificadores de curso se mantienen, por lo que el servicio puede seguir utilizando los mismos IDs para favoritos.

Las dos pantallas de detalle leen el mismo catálogo compartido. El temario y los bloques de lectura utilizan ngFor. Web añade enlaces internos mediante RouterLink y fragmentos, con desplazamiento a anclas configurado en el router raíz; móvil utiliza ScrollView. Los ejemplos se enlazan como texto para que el código del contenido sea visible sin ejecutarse como plantilla.

Los tiempos se presentan como sugeridos porque incluyen práctica autónoma. Las actividades sirven para comprobar los conceptos en el proyecto y no se registran como progreso. El catálogo permite leer el contenido sin una cuenta ni servicios externos.


## Interacciones del nuevo módulo

- **Lista y búsqueda:** ListView recicla filas. Se mantiene una colección filtrada estable y se utiliza su índice para navegar al ID correcto. FlexboxLayout organiza imagen, categoría y estrella en la fila.
- **Actualización real del modelo:** PullToRefresh es un plugin instalado y registrado con registerElement. El handler espera brevemente para mostrar el indicador, agrega un taller local aleatorio, actualiza resultados y siempre finaliza refreshing en finally. No se presenta como una descarga de un servicio.
- **Edición mediante action:** el resultado se comprueba contra las categorías permitidas. Cancelar no tiene efectos. Se modifica course.category en la instancia del servicio, por lo que detalle y favoritos muestran el mismo valor.
- **Validador propio:** LearningNoteDirective implementa Validator y se registra como multi provider de NG_VALIDATORS. La longitud se calcula después de trim, con límites inclusivos de 5 y 160. required cubre el vacío; la directiva rechaza espacios y longitudes incorrectas. La regla también se comprueba al guardar, aunque alguien invoque el método directamente.
- **Gestos y respuesta visible:** la estrella tiene longPress; un botón ofrece la misma acción. Se bloquea brevemente el itemTap posterior para evitar una navegación accidental después de la pulsación prolongada. Toasty confirma la operación y View.animate gira el control durante 1 segundo y después lo amplía un 20 % y lo devuelve a su tamaño durante 0.5 segundos. Un WeakSet evita superponer secuencias en la misma vista y finally restablece rotación y escala, incluso al cancelar. En web, dos keyframes CSS reproducen el giro y el pulso al agregar un favorito; la preferencia de reducir movimiento desactiva ambos efectos.
- **Identidad visual:** el splash usa un vector propio de libro y fondo azul, con un tema específico para Android 12+. El ícono y la bienvenida son pantallas/recursos distintos del splash nativo.
- **Estado:** favoritos de los cursos iniciales persistentes; prácticas, categorías y notas en memoria durante la sesión. No existe backend ni sincronización entre web y móvil.
- **Pruebas:** se conservan las pruebas previas y se añaden casos de IDs de talleres, cambio de categorías, asociación de notas y límites de la directiva sobre FormControl.


## Proyecto final: HTTP, SQLite y Redux con NgRx

La nueva consigna se implementa sobre el mismo catálogo. La actividad de interacciones queda identificada en MODULO_INTERACCIONES.md y su commit inmutable.

1. Express recibe GET /api/courses?q=... y filtra en SQLite con INSTR y parámetros enlazados. La normalización ignora mayúsculas y acentos. Se validan consultas repetidas y longitud, y se contemplan búsquedas vacías y sin coincidencias.
2. Los componentes muestran un campo y un botón, pero no llaman a HttpClient. CourseApiService concentra la URL, HttpParams, encabezado para ngrok, timeout y validación de la respuesta. Cancelar la suscripción evita que una búsqueda anterior sobrescriba otra más reciente. Un error HTTP se hace visible y no se disfraza con resultados locales.
3. SettingsService abstrae la persistencia con APP_SETTINGS: ApplicationSettings en NativeScript y localStorage en web. La pantalla de Settings lee el nombre, otra pantalla permite editarlo y el saludo observa username$. La URL se puede modificar sin recompilar.
4. La validación de la URL es portable y no depende del objeto URL del navegador, que NativeScript 8 no garantiza. Android permite HTTP para los hosts locales de prueba y utiliza HTTPS con ngrok.
5. NgRx Store aplica Redux mediante acciones, reducer puro y selectores. FavoritesComponent despacha readNow. HomeComponent usa Store.select con AsyncPipe, que administra su suscripción. El reducer evita duplicados y no modifica el estado anterior.
6. Se copian los cursos antes de enviarlos al Store para que sus comprobaciones de inmutabilidad no congelen los objetos del catálogo que admiten edición de categoría.
7. Los favoritos se persisten como snapshots versionados, para conservar cursos recuperados por la API incluso antes de una nueva conexión. Se mantiene lectura del formato anterior basado en IDs.
8. La base SQLite guarda cursos e historial de búsquedas. El taller aleatorio se crea en el servidor, se escribe en la base y se recupera por HTTP. Los datos y las tablas se crean automáticamente; no hace falta instalar SQLite por separado.
9. La información tiene una ubicación definida: nombre/URL/favoritos locales; cursos/historial en servidor; lecturas en Store durante la sesión; notas y cambios locales de categoría en memoria. No se anuncia sincronización entre dispositivos.
10. Se verifican por separado la lógica del cliente, la API y persistencia de SQLite, el funcionamiento real de la web y el empaquetado móvil. El túnel personal de ngrok y la ejecución nativa requieren la comprobación del usuario.

Fuentes del módulo final: https://ngrx.io/guide/store, https://expressjs.com/, https://nodejs.org/api/sqlite.html y https://ngrok.com/docs/start.


## Revisión de ingeniería — versión 2.1

Se aplicaron las recomendaciones al proyecto final conservando sus diez criterios:

- CourseSummary separa los resultados de búsqueda del Course completo. La API usa COUNT y LIMIT/OFFSET con parámetros y el cliente mantiene la consulta aplicada separada del texto todavía no enviado.
- CourseDetailsService recupera el curso por ID. Solamente un error de conexión admite una copia previamente obtenida o restaurada, con aviso visible; 404 no se oculta. No se depende de haber abierto antes el catálogo.
- FavoriteCommandsService recupera el detalle al guardar desde un resumen y comparte peticiones concurrentes. CatalogService escribe antes de publicar el nuevo favorito; si falla, devuelve el resultado y mantiene la selección anterior. La interfaz confirma únicamente el resultado real.
- La persistencia de notas es versionada y valida su contenido al restaurar. ReadingPersistenceService restaura y observa Store.select, dejando toda la E/S fuera del reducer. El Store incorpora acciones y estados de lectura. Un fallo de escritura informa que el cambio solo está en sesión y ofrece reintentar.
- Settings prueba una dirección candidata sin guardarla, y los mensajes distinguen errores de conexión, respuesta, ausencia del recurso y límites.
- El servidor acota el catálogo, historial y frecuencia de operaciones. Se confía en proxies de loopback para identificar IPs; la creación externa exige una clave y la búsqueda no. La clave se asocia al origen y no se envía en GET ni por HTTP a servidores externos.
- Las comprobaciones nuevas cubren corrupción, bloqueo de almacenamiento, persistencia tras reiniciar, detalle remoto, caché explícita, paginación, autorización, límites y recuperación. El navegador comprueba el flujo real; los bundles nativos no se presentan como ejecución en teléfono.

Fuentes para las decisiones: https://expressjs.com/guide/behind-proxies/ y https://ngrx.io/guide/store.
