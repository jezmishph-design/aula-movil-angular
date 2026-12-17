import { Inject, Injectable, InjectionToken, Optional } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { CatalogStorage, Course } from './course.model';
import { COURSES } from './courses.data';
import { PRACTICE_COURSES } from './practice-courses.data';
import { learningNoteErrors } from './learning-note.validator';
import { copyCourse, isCourse } from './course.validation';

export const CATALOG_STORAGE = new InjectionToken<CatalogStorage>('CATALOG_STORAGE');

// Un único servicio por aplicación, incluso cuando se cargan features lazy.
@Injectable({ providedIn: 'root' })
export class CatalogService {
  // Copias propias: editar una categoría no modifica los datos originales ni otra instancia.
  private courseItems: Course[] = COURSES.map(course => ({ ...course }));
  private readonly notes = new Map<number, string>();
  cacheCourses(courses: readonly Course[]): void {
    const records = new Map(this.courseItems.map(course => [course.id, course]));
    for (const course of courses) records.set(course.id, copyCourse(course));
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
    this.notes.set(id, text.trim());
    return true;
  }
  private readonly favoritesSubject: BehaviorSubject<readonly number[]>;
  readonly favorites$;

  constructor(@Optional() @Inject(CATALOG_STORAGE) private readonly storage: CatalogStorage | null) {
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
  toggleFavorite(id: number): void {
    if (!this.find(id)) return;
    const next = this.isFavorite(id)
      ? this.favoritesSubject.value.filter(item => item !== id)
      : [...this.favoritesSubject.value, id];
    this.favoritesSubject.next(next);
    try { this.storage?.write(JSON.stringify({ version: 2, favorites: this.courses.filter(course => next.includes(course.id)) })); } catch { /* Conserva estado en memoria. */ }
  }
  get favorites(): readonly Course[] {
    return this.courses.filter(course => this.isFavorite(course.id));
  }
}
