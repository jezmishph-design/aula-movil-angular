import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { RouterExtensions } from '@nativescript/angular';
import { action, EventData, isAndroid, ItemEventData, ListView } from '@nativescript/core';
import { PullToRefresh } from '@nativescript-community/ui-pulltorefresh';
import { CatalogService } from '@shared/catalog.service';
import { Course } from '@shared/course.model';
import { CourseFeedbackService } from './course-feedback.service';
import { openDrawer } from './drawer';
@Component({ selector: 'ns-course-list', templateUrl: './course-list.component.html', styleUrls: ['./courses.css'] })
export class CourseListComponent implements OnInit {
  private searchText = '';
  courses: Course[] = [];
  get query(): string { return this.searchText; }
  set query(value: string) { this.searchText = value; this.updateCourses(); }
  private updateCourses(): void { this.courses = [...this.catalog.search(this.searchText)]; }
  deviceMessage = 'Experiencia para iOS';
  refreshing = false;
  private suppressItemTapUntil = 0;
  @ViewChild('courseList', { read: ElementRef }) list?: ElementRef<ListView>;
  readonly openDrawer = openDrawer;
  constructor(public readonly catalog: CatalogService, private readonly router: RouterExtensions,
    public readonly feedback: CourseFeedbackService) {}
  ngOnInit(): void {
    this.updateCourses();
    if (isAndroid) { this.deviceMessage = 'Experiencia para Android'; }
  }
  onItemTap(event: unknown): void {
    if (Date.now() < this.suppressItemTapUntil) return;
    const course = this.courses[(event as ItemEventData).index];
    if (course) this.open(course.id);
  }
  open(id: number): void { void this.router.navigate(['/cursos', id]); }
  async chooseCategory(course: Course): Promise<void> {
    this.suppressItemTapUntil = Date.now() + 600;
    const selected = await action({ title: 'Categoría del curso', message: course.title,
      cancelButtonText: 'Cancelar', actions: ['Angular', 'NativeScript', 'TypeScript', 'Desarrollo móvil'] });
    if (this.catalog.updateCategory(course.id, selected)) {
      this.updateCourses();
      this.list?.nativeElement.refresh();
      this.feedback.notify('Categoría actualizada: ' + selected);
    }
  }
  favorite(course: Course, event: unknown): void {
    // Algunos dispositivos también emiten itemTap tras un gesto prolongado.
    this.suppressItemTapUntil = Date.now() + 600;
    this.feedback.toggleFavorite(course.id, event);
  }
  async refresh(event: unknown): Promise<void> {
    const control = (event as EventData).object as PullToRefresh;
    if (this.refreshing) { control.refreshing = false; return; }
    this.refreshing = true;
    try {
      // Simula la espera de una carga local y permite ver el indicador nativo.
      await new Promise<void>(resolve => setTimeout(resolve, 450));
      this.catalog.addRandomCourse();
      this.query = ''; // El nuevo taller debe ser visible aunque hubiera un filtro activo.
      this.list?.nativeElement.refresh();
      this.feedback.notify('Nuevo taller agregado al catálogo');
    } catch {
      this.feedback.notify('No se pudo actualizar. Intenta de nuevo.');
    } finally {
      control.refreshing = false;
      this.refreshing = false;
    }
  }
}
