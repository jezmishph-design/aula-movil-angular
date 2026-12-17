import { Component } from '@angular/core';
import { RouterExtensions } from '@nativescript/angular';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { AppState, removeReading, selectReadingCourses } from '@shared/reading.store';
import { SettingsService } from '@shared/settings.service';
import { Course } from '@shared/course.model';
import { CatalogService } from '@shared/catalog.service';
import { openDrawer } from '../cursos/drawer';
@Component({ selector: 'Home', templateUrl: './home.component.html' })
export class HomeComponent {
  readonly reading$: Observable<readonly Course[]>;
  readonly onDrawerButtonTap = openDrawer;
  constructor(private readonly router: RouterExtensions, private readonly store: Store<AppState>,
    public readonly settings: SettingsService, private readonly catalog: CatalogService) {
    this.reading$ = this.store.select(selectReadingCourses);
  }
  openCatalog(): void { void this.router.navigate(['/cursos']); }
  open(course: Course): void { this.catalog.cacheCourses([course]); void this.router.navigate(['/cursos', course.id]); }
  remove(id: number): void { this.store.dispatch(removeReading({ id })); }
  favorites(): void { void this.router.navigate(['/cursos/favoritos']); }
}
