# Guion de revisión por pares (4–6 minutos)

1. Mostrar README y la tabla de los diez requisitos. Abrir docs/template-base y contrastar app-routing.module.ts y app.component.html con la aplicación actual.
2. Usar un emulador estándar de 4 KB (comprobar adb shell getconf PAGE_SIZE → 4096), con la configuración explicada en README. Ejecutar en Android. Desde el menú existente abrir Mis cursos. Mostrar la etiqueta Experiencia para Android y señalar en TypeScript la asignación protegida por isAndroid.
3. Buscar `navegacion`: debe quedar el curso Navegación modular. Limpiar la búsqueda: vuelven los seis cursos. Buscar un texto inexistente: aparece un mensaje.
4. Abrir un curso: mostrar título, descripción, nivel, duración sugerida, objetivo y temario. Leer una explicación, su ejemplo y la actividad. Identificar los ngFor del temario y de las lecciones. En web, pulsar una entrada del temario para ir a su sección.
5. Guardar un favorito. Abrir Mis favoritos desde el drawer. Confirmar que aparece el mismo curso; abrirlo y quitarlo. Comprobar el estado vacío.
6. Guardar otro curso, cerrar y reabrir la app para verificar ApplicationSettings. La persistencia es local a esa instalación.
7. Mostrar CursosModule, su import de CursosRoutingModule y loadChildren en el router raíz. Señalar que CatalogService no se registra en el feature y que los componentes lo reciben por constructor.
8. Abrir courses.android.css y courses.ios.css: mismos selectores, distintos colores y radios. Si hay equipo iOS, comparar el resultado real. Mostrar el ícono en el drawer y ambos App_Resources.
9. Ejecutar la versión web. Repetir búsqueda, detalle y favoritos. Explicar que usa el mismo servicio y modelos, con plantillas y adaptador propios.
10. Ejecutar npm test y mostrar las siete pruebas. Aclarar qué se verificó de forma automática y qué se probó en dispositivos.

Registrar capturas o video reales al realizar la demostración. No presentar capturas del navegador como ejecución nativa. Para la entrega en la plataforma, pegar la URL del repositorio accesible para los pares.
