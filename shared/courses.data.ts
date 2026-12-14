import { Course } from './course.model';

// Contenido didáctico local compartido por la aplicación web y móvil.
export const COURSES: readonly Course[] = [
  {
    "id": 1,
    "title": "Angular desde cero",
    "category": "Angular",
    "level": "Inicial",
    "minutes": 20,
    "description": "Construye interfaces con componentes, plantillas y enlace de datos.",
    "objective": "Identificar cómo un componente presenta información y responde a las acciones de una persona.",
    "lessons": [
      {
        "title": "Componentes y plantillas",
        "body": "Un componente reúne una clase TypeScript y una plantilla. La clase conserva los datos y las acciones; la plantilla define cómo se presentan. La interpolación muestra el valor de una propiedad y se actualiza cuando Angular detecta un cambio. En Aula Móvil, el componente de lista consulta el catálogo y presenta sus cursos.",
        "example": "// Propiedad de una clase de componente\ntitle = 'Mi primer curso';\n\n<!-- Fragmento de plantilla web -->\n<h2>{{ title }}</h2>",
        "activity": "Cambia el título de un curso en shared/courses.data.ts y comprueba que la lista y el detalle muestran el nuevo texto."
      },
      {
        "title": "Directivas ngIf y ngFor",
        "body": "ngIf permite mostrar un bloque según una condición. ngFor repite un bloque para cada elemento de una colección. En este proyecto, las lecciones y los favoritos se generan con ngFor; el catálogo móvil utiliza una plantilla de ListView y el mensaje de búsqueda vacía se muestra con ngIf. En una plantilla móvil se usan controles como Label; en web se usan elementos HTML.",
        "example": "<!-- Fragmento de plantilla móvil -->\n<Label *ngFor=\"let course of courses\" [text]=\"course.title\"></Label>\n<Label *ngIf=\"courses.length === 0\" text=\"Sin resultados\"></Label>",
        "activity": "Busca una palabra que no exista y comprueba el estado vacío. Luego limpia la búsqueda y compara la plantilla de ListView del catálogo móvil con el ngFor de Mis favoritos."
      },
      {
        "title": "Comunicación entre componentes",
        "body": "Un componente puede recibir datos mediante una entrada y comunicar acciones mediante una salida. Cuando varias pantallas necesitan el mismo estado, un servicio compartido puede centralizarlo. Aula Móvil utiliza CatalogService para que la lista, el detalle y los favoritos consulten la misma selección dentro de una aplicación.",
        "example": "// Fragmento de una clase de componente hijo\n@Input() title = '';\n@Output() selected = new EventEmitter<void>();\n\n// Una acción del componente puede emitir:\nthis.selected.emit();",
        "activity": "Guarda un curso desde su detalle y abre Mis favoritos. Explica por qué el curso aparece allí aunque se trate de otro componente."
      }
    ]
  },
  {
    "id": 2,
    "title": "Navegación modular",
    "category": "Angular",
    "level": "Intermedio",
    "minutes": 25,
    "description": "Organiza funcionalidades con módulos y rutas que se cargan bajo demanda.",
    "objective": "Reconocer el recorrido del router raíz al módulo Cursos y desde allí al detalle de un curso.",
    "lessons": [
      {
        "title": "Feature modules",
        "body": "Un módulo de funcionalidad agrupa componentes relacionados con una misma tarea. CursosModule declara la lista, el detalle y los favoritos, e importa su módulo de rutas. Esta organización ayuda a localizar el código de una funcionalidad y a mantener el shell de navegación separado de las pantallas que muestra.",
        "example": "// Fragmento de la configuración del módulo\n@NgModule({\n  declarations: [CourseListComponent, CourseDetailComponent, FavoritesComponent],\n  imports: [NativeScriptCommonModule, CursosRoutingModule]\n})\nexport class CursosModule {}",
        "activity": "Abre src/app/cursos/cursos.module.ts e identifica qué componentes declara y qué módulo se ocupa de sus rutas."
      },
      {
        "title": "Rutas hijas y parámetros",
        "body": "Las rutas de un feature describen sus pantallas internas. El segmento :id representa un parámetro que permite buscar el curso seleccionado. Las rutas literales, como favoritos, deben preceder a una ruta dinámica que también podría aceptar esa palabra. Cuando el identificador no existe, la pantalla ofrece un regreso al catálogo.",
        "example": "// Fragmento de CursosRoutingModule\nconst routes: Routes = [\n  { path: '', component: CourseListComponent, pathMatch: 'full' },\n  { path: 'favoritos', component: FavoritesComponent },\n  { path: ':id', component: CourseDetailComponent }\n];",
        "activity": "Abre dos cursos y observa cómo cambia el identificador en la URL web. Prueba /cursos/999 y verifica que aparece el mensaje de curso inexistente."
      },
      {
        "title": "Lazy loading",
        "body": "El router raíz puede cargar un módulo mediante una importación dinámica cuando se accede a su ruta. Esto organiza la aplicación en bloques que se solicitan bajo demanda. En Aula Móvil, la entrada cursos resuelve CursosModule y este módulo aporta sus rutas hijas; el menú lateral móvil inicia la navegación.",
        "example": "// Entrada del router raíz móvil\n{\n  path: 'cursos',\n  loadChildren: () => import('./cursos/cursos.module').then(m => m.CursosModule)\n}",
        "activity": "Localiza loadChildren en app-routing.module.ts y sigue la importación hasta CursosModule y CursosRoutingModule. Describe el recorrido en tres pasos."
      }
    ]
  },
  {
    "id": 3,
    "title": "Primeros pasos en NativeScript",
    "category": "NativeScript",
    "level": "Inicial",
    "minutes": 20,
    "description": "Transforma tus conocimientos de Angular en una experiencia móvil nativa.",
    "objective": "Distinguir los controles y recursos de la interfaz nativa de los usados en el navegador.",
    "lessons": [
      {
        "title": "Controles nativos",
        "body": "NativeScript presenta la interfaz mediante controles de la plataforma móvil. Label muestra texto, Button permite ejecutar una acción y Image presenta una imagen. Los datos pueden proceder de un servicio Angular compartido con web, mientras que cada versión conserva una plantilla adecuada para sus propios controles.",
        "example": "<StackLayout>\n  <Label text=\"Aprende algo nuevo\" textWrap=\"true\"></Label>\n  <Button text=\"Abrir catálogo\" (tap)=\"openCatalog()\"></Button>\n</StackLayout>",
        "activity": "Abre las plantillas del detalle móvil y web. Identifica cómo muestran el mismo título con controles diferentes."
      },
      {
        "title": "Layouts y eventos tap",
        "body": "StackLayout coloca sus elementos en una secuencia y GridLayout los distribuye en filas y columnas. ScrollView permite desplazarse por un contenido más largo que la pantalla. En una plantilla móvil, tap enlaza una interacción con un método del componente. El detalle de Aula Móvil utiliza desplazamiento para poder leer las lecciones.",
        "example": "<GridLayout rows=\"auto, *\">\n  <Label row=\"0\" text=\"Mi catálogo\"></Label>\n  <ScrollView row=\"1\">\n    <StackLayout><!-- Tarjetas de los cursos --></StackLayout>\n  </ScrollView>\n</GridLayout>",
        "activity": "En el emulador, abre un curso y desplázate hasta su última actividad. Comprueba también que el botón de favoritos responde al tocarlo."
      },
      {
        "title": "Recursos Android e iOS",
        "body": "Los recursos de cada sistema se organizan en App_Resources. Android usa carpetas de recursos con nombres y densidades; iOS puede agrupar escalas en un imageset. La referencia res://catalog_icon permite solicitar el ícono propio que acompaña al proyecto. Conviene comprobar su presentación al ejecutar cada plataforma.",
        "example": "<Image src=\"res://catalog_icon\" width=\"52\" height=\"52\"></Image>\n\nAndroid: App_Resources/Android/src/main/res/drawable-xhdpi/catalog_icon.png\niOS: App_Resources/iOS/Assets.xcassets/catalog_icon.imageset/",
        "activity": "Encuentra el ícono catalog_icon en Android e iOS y comprueba que aparece en el inicio y en el detalle móvil."
      }
    ]
  },
  {
    "id": 4,
    "title": "Servicios e inyección de dependencias",
    "category": "Angular",
    "level": "Intermedio",
    "minutes": 25,
    "description": "Centraliza los datos de tu aplicación y compártelos entre pantallas.",
    "objective": "Explicar cómo una instancia global del servicio conserva favoritos y utiliza un adaptador de almacenamiento.",
    "lessons": [
      {
        "title": "Injectable y providedIn",
        "body": "Un servicio concentra una responsabilidad que varias partes de la aplicación necesitan. providedIn: root registra el servicio en el inyector raíz de la aplicación. Los componentes lo solicitan en su constructor. Si el mismo servicio se vuelve a registrar en un feature, puede crearse otra instancia y separarse el estado entre pantallas.",
        "example": "@Injectable({ providedIn: 'root' })\nexport class CatalogService { /* Datos y favoritos */ }\n\n// Dentro de un componente\nconstructor(public readonly catalog: CatalogService) {}",
        "activity": "Verifica que CatalogService contiene providedIn: root y que CursosModule no lo incluye en providers. Guarda un favorito y consulta otra pantalla."
      },
      {
        "title": "Estado con BehaviorSubject",
        "body": "BehaviorSubject conserva un valor actual y lo entrega a quien se suscribe. El servicio del proyecto mantiene una colección de identificadores favoritos y emite otra colección cuando se añade o quita uno. Exponer un observable permite escuchar cambios sin dar a los consumidores acceso directo al método next del sujeto.",
        "example": "private readonly favoritesSubject = new BehaviorSubject<readonly number[]>([]);\nreadonly favorites$ = this.favoritesSubject.asObservable();\n\n// La actualización se realiza dentro del servicio\nthis.favoritesSubject.next(nextIds);",
        "activity": "Guarda dos cursos y quita uno. Ejecuta npm test y localiza la prueba que comprueba la secuencia emitida a los observadores."
      },
      {
        "title": "Adaptadores de almacenamiento",
        "body": "Una interfaz de almacenamiento define qué operaciones necesita el servicio sin ligarlo a un sistema concreto. El token CATALOG_STORAGE recibe un adaptador desde el inyector raíz: localStorage en web y ApplicationSettings en móvil. Los favoritos se conservan localmente; no se sincronizan entre el navegador y el emulador.",
        "example": "export interface CatalogStorage {\n  read(): string | null;\n  write(value: string): void;\n}\n\n// Proveedor del adaptador nativo en AppModule\n{ provide: CATALOG_STORAGE, useFactory: nativeStorageFactory }",
        "activity": "Guarda un curso y reinicia la aplicación en la misma plataforma. Comprueba que sigue guardado. Explica por qué el navegador y el emulador pueden tener favoritos diferentes."
      }
    ]
  },
  {
    "id": 5,
    "title": "Diseño para Android e iOS",
    "category": "NativeScript",
    "level": "Intermedio",
    "minutes": 20,
    "description": "Adapta estilos, recursos e interacciones según el sistema operativo.",
    "objective": "Localizar las variaciones de estilo y la asignación condicional que distingue Android de iOS.",
    "lessons": [
      {
        "title": "Archivos android.css e ios.css",
        "body": "NativeScript puede resolver archivos específicos de plataforma a partir de un nombre común. Los componentes del proyecto referencian courses.css y el empaquetador selecciona courses.android.css o courses.ios.css. Ambos importan courses-common.css. Así se comparte la mayor parte del diseño y se mantienen visibles las diferencias que requiere cada sistema.",
        "example": "/* courses.android.css */\n.primary-button { background-color: #176b5a; border-radius: 6; }\n\n/* courses.ios.css */\n.primary-button { background-color: #245edb; border-radius: 18; }",
        "activity": "Compara los dos archivos y encuentra el cambio de color y radio. Ejecuta los comandos bundle de cada plataforma y observa qué archivo CSS resuelve Webpack."
      },
      {
        "title": "Imágenes res://",
        "body": "Una imagen nativa puede tener varias resoluciones para conservar su nitidez en pantallas con diferente densidad. El proyecto incluye cinco densidades Android y tres escalas iOS del ícono catalog_icon. La plantilla solicita el recurso por su nombre lógico y establece el tamaño de presentación, sin apuntar a una densidad específica.",
        "example": "<Image src=\"res://catalog_icon\" width=\"48\" height=\"48\"></Image>\n\nAndroid: drawable-mdpi, drawable-hdpi, drawable-xhdpi…\niOS: imágenes con escalas 1x, 2x y 3x en Contents.json",
        "activity": "Revisa el archivo Contents.json del imageset iOS y relaciónalo con las tres imágenes. Localiza después las cinco versiones Android del mismo ícono."
      },
      {
        "title": "Condicional isAndroid",
        "body": "isAndroid permite ejecutar una rama de TypeScript solo en Android. En CourseListComponent se parte de un texto para iOS y se asigna otro valor dentro de esa condición. El mensaje se presenta en la lista para que la decisión sea verificable. El código específico de dispositivo queda en la interfaz móvil y no entra en el servicio compartido.",
        "example": "deviceMessage = 'Experiencia para iOS';\n\nngOnInit(): void {\n  if (isAndroid) {\n    this.deviceMessage = 'Experiencia para Android';\n  }\n}",
        "activity": "Abre Mis cursos en Android y comprueba el texto Experiencia para Android. Identifica la única rama que asigna ese valor y explica qué texto queda en iOS."
      }
    ]
  },
  {
    "id": 6,
    "title": "TypeScript práctico",
    "category": "TypeScript",
    "level": "Inicial",
    "minutes": 15,
    "description": "Modela información y escribe lógica compartida con tipos explícitos.",
    "objective": "Utilizar interfaces y funciones tipadas para organizar el catálogo sin depender de una interfaz visual.",
    "lessons": [
      {
        "title": "Interfaces y tipos",
        "body": "Una interfaz describe la forma que debe tener un objeto durante la comprobación de TypeScript. Course reúne los datos de cada curso y CourseLesson describe una lección con explicación, ejemplo y actividad. Los tipos ayudan a detectar campos o usos incorrectos al compilar, pero no validan automáticamente información recibida de un archivo o de una API.",
        "example": "export interface CourseLesson {\n  readonly title: string;\n  readonly body: string;\n  readonly example: string;\n  readonly activity: string;\n}",
        "activity": "Abre shared/course.model.ts y encuentra la relación entre Course y CourseLesson. Añade temporalmente un campo mal escrito en una copia y observa el error que informa el compilador."
      },
      {
        "title": "Funciones y colecciones",
        "body": "find permite obtener un elemento que cumple una condición y devuelve undefined si no existe. filter crea una colección con los elementos que coinciden, mientras que map transforma cada elemento. El servicio utiliza estas operaciones para buscar cursos y resolver favoritos. Un resultado ausente se trata explícitamente en la pantalla de detalle.",
        "example": "find(id: number): Course | undefined {\n  return this.courses.find(course => course.id === id);\n}\n\nconst titles = this.courses.map(course => course.title);",
        "activity": "Consulta /cursos/999 en web y verifica el estado de curso inexistente. Explica qué devuelve find y por qué la plantilla debe comprobarlo antes de mostrar el contenido."
      },
      {
        "title": "Separación de responsabilidades",
        "body": "Los datos de las lecciones viven en courses.data.ts, sus tipos en course.model.ts y las operaciones de catálogo en catalog.service.ts. Los componentes se ocupan de presentar la información y recibir acciones. Esta división permite utilizar el mismo contenido y reglas de favoritos en web y móvil, con plantillas diferentes para cada entorno.",
        "example": "shared/course.model.ts       → Tipos\nshared/courses.data.ts       → Contenido\nshared/catalog.service.ts    → Búsqueda y favoritos\nweb/src/ y src/app/          → Presentación",
        "activity": "Cambia la descripción de una lección en shared/courses.data.ts. Comprueba que ambas versiones pueden compilar usando ese mismo archivo y explica qué partes no fue necesario duplicar."
      }
    ]
  }
];
