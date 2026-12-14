import { Course } from './course.model';

// Banco local para generar talleres aleatorios sin depender de una conexión.
export const PRACTICE_COURSES: readonly Omit<Course, 'id'>[] = [
  {
    title: 'Taller de formularios', category: 'Angular', level: 'Práctica', minutes: 15,
    description: 'Conecta un campo editable con su modelo y comprueba sus errores.',
    objective: 'Crear una experiencia de edición que permita guardar solamente datos válidos.',
    lessons: [{ title: 'Validación con una directiva',
      body: 'Una directiva registrada en NG_VALIDATORS agrega reglas a un control Angular. El control expone valid, invalid y errors. La regla se evalúa cuando cambia el valor; el formulario puede mostrar el error y desactivar Guardar.',
      example: '<TextView [(ngModel)]="note" appLearningNote required></TextView>',
      activity: 'Abre una nota del catálogo. Prueba espacios, cuatro letras y una frase válida. Explica por qué solamente la última permite guardar.' }]
  },
  {
    title: 'Taller de listas interactivas', category: 'NativeScript', level: 'Práctica', minutes: 15,
    description: 'Explora plantillas de filas, selección y actualización del listado.',
    objective: 'Relacionar cada fila visible con el objeto del catálogo que representa.',
    lessons: [{ title: 'Datos y reciclaje de filas',
      body: 'ListView reutiliza las vistas de filas al desplazarse. Una plantilla define su contenido y el índice de itemTap identifica el objeto en la lista filtrada. Después de actualizar datos hay que refrescar la vista y finalizar el indicador de actualización.',
      example: 'const course = this.courses[args.index];\nthis.router.navigate(["/cursos", course.id]);',
      activity: 'Filtra por un título, abre el resultado y comprueba que el detalle coincide. Limpia el filtro y desliza hacia abajo para agregar otra práctica.' }]
  },
  {
    title: 'Taller de experiencia móvil', category: 'Desarrollo móvil', level: 'Práctica', minutes: 10,
    description: 'Combina mensajes breves, gestos y animaciones con una acción concreta.',
    objective: 'Dar una respuesta visible cuando el usuario guarda un curso.',
    lessons: [{ title: 'Respuesta a una acción',
      body: 'Un toast confirma una acción sin interrumpir la navegación. Una animación breve destaca el control que cambió. Los gestos adicionales deben explicarse y conservar una alternativa mediante un botón accesible.',
      example: 'new Toasty({ text: "Curso guardado" }).show();',
      activity: 'Guarda un favorito con el botón. Después prueba la pulsación prolongada de la estrella y comprueba el resultado en Mis favoritos.' }]
  }
];
