# Decisiones y evidencias de aprendizaje

## Qué procede de la plantilla

El shell utiliza RadSideDrawer, las directivas tkDrawerContent y tkMainContent, RouterExtensions y page-router-outlet. Se mantienen los cinco módulos de funcionalidades y sus rutas de carga diferida. Los originales de los cuatro archivos principales están en template-base para compararlos con src/app.

## Qué se elaboró para la actividad

1. Se agregó CursosModule, con tres componentes que tienen responsabilidades concretas: buscar/listar, mostrar detalle y consultar favoritos.
2. Se creó CursosRoutingModule. La ruta literal `favoritos` precede a `:id` para que no sea interpretada como un identificador.
3. Se añadieron entradas al drawer existente, sin crear otro menú móvil. El detalle de un curso mantiene seleccionada la entrada Mis cursos.
4. CatalogService concentra datos, búsqueda y favoritos. Se usa providedIn root y no se vuelve a registrar en los módulos lazy. Así, todos los componentes de la misma aplicación comparten una instancia.
5. Los favoritos se exponen mediante BehaviorSubject y una interfaz de almacenamiento. El inyector raíz suministra un adaptador nativo o uno web; el servicio no importa controles nativos ni objetos del navegador.
6. Las vistas usan ngFor para cursos y lecciones. La lista incluye trackById para identificar cada curso de forma estable.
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
