import { Injectable } from '@angular/core';
import { catchError, defer, finalize, map, Observable, of, shareReplay } from 'rxjs';
import { CatalogService } from './catalog.service';
import { CourseApiService } from './course-api.service';
import { FavoriteResult } from './course.model';
import { apiErrorMessage } from './api-error';
@Injectable({ providedIn: 'root' })
export class FavoriteCommandsService {
  private readonly pending = new Map<number, Observable<FavoriteResult>>();
  constructor(private readonly catalog: CatalogService, private readonly api: CourseApiService) {}
  toggle(id: number): Observable<FavoriteResult> {
    const previous = this.pending.get(id);
    if (previous) return previous;
    const request = defer(() => this.catalog.isFavorite(id) ? of(this.catalog.toggleFavorite(id)) :
      this.api.detail(id).pipe(map(course => { this.catalog.cacheCourses([course]); return this.catalog.toggleFavorite(id); })))
      .pipe(catchError(error => of({ ok: false, persisted: false, message: apiErrorMessage(error) })),
        finalize(() => { this.pending.delete(id); }), shareReplay({ bufferSize: 1, refCount: false }));
    this.pending.set(id, request);
    return request;
  }
}
