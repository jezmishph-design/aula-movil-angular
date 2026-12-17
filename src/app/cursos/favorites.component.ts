import { Component } from '@angular/core';
import { RouterExtensions } from '@nativescript/angular';
import { CatalogService } from '@shared/catalog.service';
import { CourseFeedbackService } from './course-feedback.service';
import { Store } from '@ngrx/store';
import { AppState, readNow } from '@shared/reading.store';
import { Course } from '@shared/course.model';
import { copyCourse } from '@shared/course.validation';
import { openDrawer } from './drawer';
@Component({ selector: 'ns-favorites', templateUrl: './favorites.component.html', styleUrls: ['./courses.css'] })
export class FavoritesComponent {
  readonly openDrawer = openDrawer;
  constructor(public readonly catalog: CatalogService, private readonly router: RouterExtensions, public readonly feedback: CourseFeedbackService, private readonly store: Store<AppState>) {}
  read(course: Course): void {
    this.store.dispatch(readNow({ course: copyCourse(course) }));
    this.feedback.notify('Curso disponible en Leer ahora de la pantalla principal');
  }
  home(): void { void this.router.navigate(['/home']); }
  open(id: number): void { this.router.navigate(['/cursos', id]); }
  browse(): void { this.router.navigate(['/cursos']); }
}
