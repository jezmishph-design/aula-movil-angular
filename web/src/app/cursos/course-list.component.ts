import { Component } from '@angular/core';
import { CatalogService } from '@shared/catalog.service';
import { Course } from '@shared/course.model';
@Component({ selector: 'app-course-list', templateUrl: './course-list.component.html' })
export class CourseListComponent {
  query = '';
  toast = '';
  categoryCourse?: Course;
  private toastTimer?: ReturnType<typeof setTimeout>;
  refresh(): void {
    this.catalog.addRandomCourse();
    this.query = '';
    this.notify('Nuevo taller agregado al catálogo');
  }
  favorite(id: number): void {
    this.catalog.toggleFavorite(id);
    this.notify(this.catalog.isFavorite(id) ? 'Curso guardado en favoritos' : 'Curso eliminado de favoritos');
  }
  chooseCategory(category: string): void {
    if (this.categoryCourse && this.catalog.updateCategory(this.categoryCourse.id, category)) this.notify('Categoría actualizada: ' + category);
    this.categoryCourse = undefined;
  }
  private notify(message: string): void {
    this.toast = message;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => { this.toast = ''; }, 3000);
  }
  ngOnDestroy(): void { clearTimeout(this.toastTimer); }
  constructor(public readonly catalog: CatalogService) {}
  get courses(): readonly Course[] { return this.catalog.search(this.query); }
  trackById(_index: number, course: Course): number { return course.id; }
}
