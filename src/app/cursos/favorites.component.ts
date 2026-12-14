import { Component } from '@angular/core';
import { RouterExtensions } from '@nativescript/angular';
import { CatalogService } from '@shared/catalog.service';
import { CourseFeedbackService } from './course-feedback.service';
import { openDrawer } from './drawer';
@Component({ selector: 'ns-favorites', templateUrl: './favorites.component.html', styleUrls: ['./courses.css'] })
export class FavoritesComponent {
  readonly openDrawer = openDrawer;
  constructor(public readonly catalog: CatalogService, private readonly router: RouterExtensions, public readonly feedback: CourseFeedbackService) {}
  open(id: number): void { this.router.navigate(['/cursos', id]); }
  browse(): void { this.router.navigate(['/cursos']); }
}
