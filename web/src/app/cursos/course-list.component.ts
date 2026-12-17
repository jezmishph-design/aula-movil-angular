import { Component, OnDestroy, OnInit } from '@angular/core';
import { firstValueFrom, finalize, Subscription } from 'rxjs';
import { CatalogService } from '@shared/catalog.service';
import { CourseApiService } from '@shared/course-api.service';
import { Course } from '@shared/course.model';
@Component({ selector: 'app-course-list', templateUrl: './course-list.component.html' })
export class CourseListComponent implements OnInit, OnDestroy {
  query = '';
  courses: Course[] = [];
  total = 0;
  loading = false;
  refreshing = false;
  error = '';
  toast = '';
  categoryCourse?: Course;
  private toastTimer?: ReturnType<typeof setTimeout>;
  private request?: Subscription;
  constructor(public readonly catalog: CatalogService, private readonly api: CourseApiService) {}
  ngOnInit(): void { this.search(); }
  search(): void {
    this.request?.unsubscribe();
    this.error = '';
    this.courses = [];
    this.total = 0;
    if (this.query.trim().length > 100) { this.error = 'La búsqueda admite hasta 100 caracteres.'; return; }
    this.loading = true;
    this.request = this.api.search(this.query).pipe(finalize(() => { this.loading = false; })).subscribe({
      next: result => { this.catalog.cacheCourses(result.items); this.courses = result.items.map(course => this.catalog.find(course.id)!); this.total = result.total; },
      error: () => { this.error = 'No se pudo conectar al catálogo. Inicia la API y revisa su dirección en Settings.'; }
    });
  }
  async refresh(): Promise<void> {
    if (this.refreshing) return;
    this.refreshing = true;
    try { await firstValueFrom(this.api.addPractice()); this.query = ''; this.search(); this.notify('Nuevo taller guardado en la base de datos'); }
    catch { this.notify('No se pudo agregar el taller. Revisa la conexión con la API.'); }
    finally { this.refreshing = false; }
  }
  favorite(id: number): void {
    this.catalog.toggleFavorite(id);
    this.notify(this.catalog.isFavorite(id) ? 'Curso guardado en favoritos' : 'Curso eliminado de favoritos');
  }
  chooseCategory(category: string): void {
    if (this.categoryCourse && this.catalog.updateCategory(this.categoryCourse.id, category)) this.notify('Categoría actualizada para esta sesión: ' + category);
    this.categoryCourse = undefined;
  }
  private notify(message: string): void {
    this.toast = message;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => { this.toast = ''; }, 3000);
  }
  ngOnDestroy(): void { clearTimeout(this.toastTimer); this.request?.unsubscribe(); }
  trackById(_index: number, course: Course): number { return course.id; }
}
