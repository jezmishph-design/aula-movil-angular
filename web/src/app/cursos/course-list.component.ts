import { Component, OnDestroy, OnInit } from '@angular/core';
import { firstValueFrom, finalize, Subject, Subscription, takeUntil } from 'rxjs';
import { CatalogService } from '@shared/catalog.service';
import { CourseApiService } from '@shared/course-api.service';
import { apiErrorMessage } from '@shared/api-error';
import { FavoriteCommandsService } from '@shared/favorite-commands.service';
import { CourseSummary } from '@shared/course.model';
@Component({ selector: 'app-course-list', templateUrl: './course-list.component.html' })
export class CourseListComponent implements OnInit, OnDestroy {
  query = '';
  courses: CourseSummary[] = [];
  total = 0;
  page = 1;
  pageSize = 12;
  private appliedQuery = '';
  loading = false;
  refreshing = false;
  error = '';
  toast = '';
  categoryCourse?: CourseSummary;
  readonly favoriteBusy = new Set<number>();
  private toastTimer?: ReturnType<typeof setTimeout>;
  private request?: Subscription;
  private readonly destroyed$ = new Subject<void>();
  constructor(public readonly catalog: CatalogService, private readonly api: CourseApiService, private readonly favorites: FavoriteCommandsService) {}
  ngOnInit(): void { this.search(); }
  changePage(page: number): void { this.search(page, false); }
  search(page = 1, applyQuery = true): void {
    if (applyQuery) this.appliedQuery = this.query;
    this.page = page;
    this.request?.unsubscribe();
    this.error = '';
    this.courses = [];
    this.total = 0;
    if (this.appliedQuery.trim().length > 100) { this.error = 'La búsqueda admite hasta 100 caracteres.'; return; }
    this.loading = true;
    this.request = this.api.search(this.appliedQuery, page).pipe(finalize(() => { this.loading = false; })).subscribe({
      next: result => { this.courses = result.items; this.total = result.total; this.page = result.page; this.pageSize = result.pageSize; },
      error: error => { this.error = apiErrorMessage(error); }
    });
  }
  async refresh(): Promise<void> {
    if (this.refreshing) return;
    this.refreshing = true;
    try { await firstValueFrom(this.api.addPractice()); this.query = ''; this.search(); this.notify('Nuevo taller guardado en la base de datos'); }
    catch (error) { this.notify(apiErrorMessage(error)); }
    finally { this.refreshing = false; }
  }
  favorite(id: number): void {
    if (this.favoriteBusy.has(id)) return;
    this.favoriteBusy.add(id);
    this.favorites.toggle(id).pipe(takeUntil(this.destroyed$)).subscribe(result => { this.favoriteBusy.delete(id); this.notify(result.message); });
  }

  chooseCategory(category: string): void {
    if (this.categoryCourse && ['Angular','NativeScript','TypeScript','Desarrollo móvil'].includes(category)) {
      this.categoryCourse.category = category;
      this.catalog.updateCategory(this.categoryCourse.id, category);
      this.notify('Categoría actualizada para esta vista: ' + category);
    }
    this.categoryCourse = undefined;
  }
  private notify(message: string): void {
    this.toast = message;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => { this.toast = ''; }, 3000);
  }
  ngOnDestroy(): void { this.destroyed$.next(); this.destroyed$.complete(); clearTimeout(this.toastTimer); this.request?.unsubscribe(); }
  trackById(_index: number, course: CourseSummary): number { return course.id; }
}
