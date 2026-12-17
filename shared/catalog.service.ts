import { Inject, Injectable, InjectionToken, Optional } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { CatalogStorage, Course, FavoriteResult } from './course.model';
import { COURSES } from './courses.data';
import { PRACTICE_COURSES } from './practice-courses.data';
import { learningNoteErrors } from './learning-note.validator';
import { APP_SETTINGS, KeyValueStorage } from './settings.service';
import { copyCourse, isCourse } from './course.validation';

export const CATALOG_STORAGE = new InjectionToken<CatalogStorage>('CATALOG_STORAGE');

// Un único servicio por aplicación, incluso cuando se cargan features lazy.
@Injectable({ providedIn: 'root' })
export class CatalogService {
  // Copias propias: editar una categoría no modifica los datos originales ni otra instancia.
  private courseItems: Course[] = COURSES.map(course => ({ ...course }));
  private readonly remoteIds = new Set<number>();
  hasCached(id: number): boolean { return this.remoteIds.has(id); }
  private readonly notes = new Map<number, string>();
  cacheCourses(courses: readonly Course[]): void {
    const records = new Map(this.courseItems.map(course => [course.id, course]));
    for (const course of courses) { records.set(course.id, copyCourse(course)); this.remoteIds.add(course.id); }
    this.courseItems = [...records.values()];
  }
  get courses(): readonly Course[] { return this.courseItems; }

  addRandomCourse(): Course {
    const template = PRACTICE_COURSES[Math.floor(Math.random() * PRACTICE_COURSES.length)];
    const id = Math.max(...this.courseItems.map(course => course.id)) + 1;
    const course: Course = { ...template, id, title: `${template.title} · práctica ${id - COURSES.length}` };
    this.courseItems = [course, ...this.courseItems];
    return course;
  }
  updateCategory(id: number, category: string): boolean {
    const course = this.find(id);
    if (!course || !['Angular', 'NativeScript', 'TypeScript', 'Desarrollo móvil'].includes(category)) return false;
    course.category = category;
    return true;
  }
  noteFor(id: number): string { return this.notes.get(id) ?? ''; }
  saveNote(id: number, text: string): boolean {
    if (!this.find(id) || !text.trim() || learningNoteErrors(text)) return false;
    const value = text.trim();
    const next = Object.fromEntries([...this.notes, [id, value]]);
    try { this.preferences?.set('aula-notes-v1', JSON.stringify({ version: 1, notes: next })); } catch { return false; }
    this.notes.set(id, value);
    return true;
  }
  private readonly favoritesSubject: BehaviorSubject<readonly number[]>;
  readonly favorites$;

  constructor(@Optional() @Inject(CATALOG_STORAGE) private readonly storage: CatalogStorage | null,
    @Optional() @Inject(APP_SETTINGS) private readonly preferences: KeyValueStorage | null = null) {
    try {
      const data = JSON.parse(preferences?.get('aula-notes-v1') ?? '{}');
      if (data.version === 1 && data.notes && typeof data.notes === 'object') {
        for (const [key, value] of Object.entries(data.notes)) {
          const id = Number(key);
          if (Number.isSafeInteger(id) && id > 0 && typeof value === 'string' && value.trim() && !learningNoteErrors(value)) this.notes.set(id, value.trim());
        }
      }
    } catch { /* Una nota dañada no impide abrir el catálogo. */ }
    let ids: number[] = [];
    try {
      const saved: unknown = JSON.parse(storage?.read() ?? '[]');
      if (Array.isArray(saved)) {
        ids = [...new Set(saved.filter((id): id is number =>
          typeof id === 'number' && this.courses.some(course => course.id === id)))];
      } else if (saved && typeof saved === 'object' && 'favorites' in saved && Array.isArray(saved.favorites)) {
        const courses = saved.favorites.filter(isCourse);
        this.cacheCourses(courses);
        ids = [...new Set(courses.map(course => course.id))];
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
  toggleFavorite(id: number): FavoriteResult {
    if (!this.find(id)) return { ok: false, persisted: false, message: 'No se encontró el curso. Vuelve a abrir su detalle.' };
    const next = this.isFavorite(id) ? this.favoritesSubject.value.filter(item => item !== id) : [...this.favoritesSubject.value, id];
    try { this.storage?.write(JSON.stringify({ version: 2, favorites: this.courses.filter(course => next.includes(course.id)) })); }
    catch { return { ok: false, persisted: false, message: 'No se pudo guardar el cambio de favorito. Intenta de nuevo.' }; }
    this.favoritesSubject.next(next);
    const message = next.includes(id) ? 'Curso guardado en favoritos' : 'Curso eliminado de favoritos';
    return { ok: true, persisted: !!this.storage, message: this.storage ? message : 'Favorito actualizado solo durante esta sesión' };
  }
  get favorites(): readonly Course[] {
    return this.courses.filter(course => this.isFavorite(course.id));
  }
}
