import { Course } from './course.model';
/** Contenido útil incluso sin una versión web publicada: no comparte localhost ni ngrok. */
export function courseShareText(course: Pick<Course, 'title' | 'description' | 'level' | 'minutes'>): string {
  return `Te recomiendo «${course.title}» en Aula Móvil.\n${course.description}\nNivel: ${course.level} · ${course.minutes} min sugeridos.`.slice(0, 1000);
}
