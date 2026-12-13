import { Inject, Injectable, InjectionToken, Optional } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { CatalogStorage, Course } from './course.model';
import { COURSES } from './courses.data';

export const CATALOG_STORAGE = new InjectionToken<CatalogStorage>('CATALOG_STORAGE');

// Un único servicio por aplicación, incluso cuando se cargan features lazy.
@Injectable({ providedIn: 'root' })
export class CatalogService {
  readonly courses: readonly Course[] = COURSES;
  private readonly favoritesSubject: BehaviorSubject<readonly number[]>;
  readonly favorites$;

  constructor(@Optional() @Inject(CATALOG_STORAGE) private readonly storage: CatalogStorage | null) {
    let ids: number[] = [];
    try {
      const saved: unknown = JSON.parse(storage?.read() ?? '[]');
      if (Array.isArray(saved)) {
        ids = [...new Set(saved.filter((id): id is number =>
          typeof id === 'number' && this.courses.some(course => course.id === id)))];
      }
    } catch { /* Un almacenamiento no disponible o corrupto no bloquea la app. */ }
    this.favoritesSubject = new BehaviorSubject<readonly number[]>(ids);
    this.favorites$ = this.favoritesSubject.asObservable();
  }

  find(id: number): Course | undefined {
    return this.courses.find(course => course.id === id);
  }
  search(query = ''): readonly Course[] {
    const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const term = normalize(query.trim());
    return this.courses.filter(course => normalize(course.title + ' ' + course.category).includes(term));
  }
  isFavorite(id: number): boolean { return this.favoritesSubject.value.includes(id); }
  toggleFavorite(id: number): void {
    if (!this.find(id)) return;
    const next = this.isFavorite(id)
      ? this.favoritesSubject.value.filter(item => item !== id)
      : [...this.favoritesSubject.value, id];
    this.favoritesSubject.next(next);
    try { this.storage?.write(JSON.stringify(next)); } catch { /* Conserva estado en memoria. */ }
  }
  get favorites(): readonly Course[] {
    return this.courses.filter(course => this.isFavorite(course.id));
  }
}
