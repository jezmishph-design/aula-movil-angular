import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { RouterExtensions } from '@nativescript/angular';
import { action, EventData, isAndroid, ItemEventData, ListView } from '@nativescript/core';
import { PullToRefresh } from '@nativescript-community/ui-pulltorefresh';
import { firstValueFrom, finalize, Subscription } from 'rxjs';
import { CatalogService } from '@shared/catalog.service';
import { CourseApiService } from '@shared/course-api.service';
import { Course } from '@shared/course.model';
import { CourseFeedbackService } from './course-feedback.service';
import { openDrawer } from './drawer';
@Component({ selector: 'ns-course-list', templateUrl: './course-list.component.html', styleUrls: ['./courses.css'] })
export class CourseListComponent implements OnInit, OnDestroy {
  query = '';
  courses: Course[] = [];
  total = 0;
  loading = false;
  error = '';
  deviceMessage = 'Experiencia para iOS';
  refreshing = false;
  private request?: Subscription;
  private suppressItemTapUntil = 0;
  @ViewChild('courseList', { read: ElementRef }) list?: ElementRef<ListView>;
  readonly openDrawer = openDrawer;
  constructor(public readonly catalog: CatalogService, private readonly router: RouterExtensions,
    private readonly api: CourseApiService, public readonly feedback: CourseFeedbackService) {}
  ngOnInit(): void {
    if (isAndroid) this.deviceMessage = 'Experiencia para Android';
    this.search();
  }
  search(): void {
    this.request?.unsubscribe();
    this.error = '';
    this.courses = [];
    this.total = 0;
    if (this.query.trim().length > 100) { this.error = 'La búsqueda admite hasta 100 caracteres.'; return; }
    this.loading = true;
    this.request = this.api.search(this.query).pipe(finalize(() => { this.loading = false; })).subscribe({
      next: result => {
        this.catalog.cacheCourses(result.items);
        this.courses = result.items.map(course => this.catalog.find(course.id)!);
        this.total = result.total;
      },
      error: () => { this.error = 'No se pudo conectar al catálogo. Inicia la API y revisa la dirección en Settings.'; }
    });
  }
  settings(): void { void this.router.navigate(['/settings']); }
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
      this.list?.nativeElement.refresh();
      this.feedback.notify('Categoría actualizada para esta sesión: ' + selected);
    }
  }
  favorite(course: Course, event: unknown): void {
    this.suppressItemTapUntil = Date.now() + 600;
    this.feedback.toggleFavorite(course.id, event);
  }
  async refresh(event: unknown): Promise<void> {
    const control = (event as EventData).object as PullToRefresh;
    if (this.refreshing) { control.refreshing = false; return; }
    this.refreshing = true;
    try {
      await firstValueFrom(this.api.addPractice());
      this.query = '';
      this.search();
      this.feedback.notify('Nuevo taller guardado en la base de datos');
    } catch { this.feedback.notify('No se pudo agregar el taller. Revisa la conexión con la API.'); }
    finally { control.refreshing = false; this.refreshing = false; }
  }
  ngOnDestroy(): void { this.request?.unsubscribe(); }
}
