import { Component } from '@angular/core';
import { Store } from '@ngrx/store';
import { CatalogService } from '@shared/catalog.service';
import { AppState, readNow } from '@shared/reading.store';
import { Course } from '@shared/course.model';
import { copyCourse } from '@shared/course.validation';
@Component({ selector: 'app-favorites', templateUrl: './favorites.component.html' })
export class FavoritesComponent {
  message = '';
  constructor(public readonly catalog: CatalogService, private readonly store: Store<AppState>) {}
  read(course: Course): void {
    this.store.dispatch(readNow({ course: copyCourse(course) }));
    this.message = 'Curso disponible en Leer ahora de la pantalla principal.';
  }
}
