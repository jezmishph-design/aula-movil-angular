import { Course } from './course.model';
export const COURSES: readonly Course[] = [
  { id: 1, title: 'Angular desde cero', category: 'Angular', level: 'Inicial', minutes: 90,
    description: 'Construye interfaces con componentes, plantillas y enlace de datos.',
    lessons: ['Componentes y plantillas', 'Directivas ngIf y ngFor', 'Comunicación entre componentes'] },
  { id: 2, title: 'Navegación modular', category: 'Angular', level: 'Intermedio', minutes: 70,
    description: 'Organiza funcionalidades con módulos y rutas que se cargan bajo demanda.',
    lessons: ['Feature modules', 'Rutas hijas y parámetros', 'Lazy loading'] },
  { id: 3, title: 'Primeros pasos en NativeScript', category: 'NativeScript', level: 'Inicial', minutes: 80,
    description: 'Transforma tus conocimientos de Angular en una experiencia móvil nativa.',
    lessons: ['Controles nativos', 'Layouts y eventos tap', 'Recursos Android e iOS'] },
  { id: 4, title: 'Servicios e inyección de dependencias', category: 'Angular', level: 'Intermedio', minutes: 60,
    description: 'Centraliza los datos de tu aplicación y compártelos entre pantallas.',
    lessons: ['Injectable y providedIn', 'Estado con BehaviorSubject', 'Adaptadores de almacenamiento'] },
  { id: 5, title: 'Diseño para Android e iOS', category: 'NativeScript', level: 'Intermedio', minutes: 55,
    description: 'Adapta estilos, recursos e interacciones según el sistema operativo.',
    lessons: ['Archivos android.css e ios.css', 'Imágenes res://', 'Condicional isAndroid'] },
  { id: 6, title: 'TypeScript práctico', category: 'TypeScript', level: 'Inicial', minutes: 65,
    description: 'Modela información y escribe lógica compartida con tipos explícitos.',
    lessons: ['Interfaces y tipos', 'Funciones y colecciones', 'Separación de responsabilidades'] }
];
