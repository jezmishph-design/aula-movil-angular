import { Injectable } from '@angular/core';
import { Course } from '@shared/course.model';
import { courseShareText } from '@shared/course-share';
@Injectable({ providedIn: 'root' })
export class CourseSharingService {
  async share(course: Course): Promise<string> {
    const text = courseShareText(course);
    if (typeof navigator.share === 'function') {
      try { await navigator.share({ title: course.title, text }); return 'Recomendación compartida.'; }
      catch (error) {
        if (error && typeof error === 'object' && 'name' in error && error.name === 'AbortError') return 'Compartir cancelado.';
        return 'No se pudo abrir el menú de compartir. Puedes copiar la recomendación que aparece abajo.';
      }
    }
    try { await navigator.clipboard.writeText(text); return 'Recomendación copiada. Puedes pegarla en tu aplicación favorita.'; }
    catch { return 'Puedes seleccionar y copiar la recomendación que aparece abajo.'; }
  }
}
