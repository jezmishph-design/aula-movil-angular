import { Injectable } from '@angular/core';
import { catchError, map, Observable, of } from 'rxjs';
import { CourseApiService } from './course-api.service';
import { CatalogService } from './catalog.service';
import { Course } from './course.model';
import { apiErrorMessage, isConnectionError } from './api-error';
export interface CourseDetails { course?: Course; error: string; offline: boolean; }
@Injectable({ providedIn: 'root' })
export class CourseDetailsService {
  constructor(private readonly api: CourseApiService, private readonly catalog: CatalogService) {}
  load(id: number): Observable<CourseDetails> {
    if (!Number.isSafeInteger(id) || id < 1) return of({ error: 'Identificador de curso inválido.', offline: false });
    return this.api.detail(id).pipe(map(course => {
      this.catalog.cacheCourses([course]);
      return { course: this.catalog.find(id), error: '', offline: false };
    }), catchError(error => {
      const cached = this.catalog.hasCached(id) ? this.catalog.find(id) : undefined;
      return of(cached && isConnectionError(error)
        ? { course: cached, error: 'Sin conexión. Estás viendo una copia guardada del curso.', offline: true }
        : { error: apiErrorMessage(error), offline: false });
    }));
  }
}
