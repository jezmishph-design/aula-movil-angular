import { Component, OnInit } from '@angular/core';
import { RouterExtensions } from '@nativescript/angular';
import { isAndroid } from '@nativescript/core';
import { CatalogService } from '@shared/catalog.service';
import { Course } from '@shared/course.model';
import { openDrawer } from './drawer';
@Component({ selector: 'ns-course-list', templateUrl: './course-list.component.html', styleUrls: ['./courses.css'] })
export class CourseListComponent implements OnInit {
  query = '';
  deviceMessage = 'Experiencia para iOS';
  readonly openDrawer = openDrawer;
  constructor(public readonly catalog: CatalogService, private readonly router: RouterExtensions) {}
  ngOnInit(): void {
    // Esta asignación se ejecuta exclusivamente en Android (requisito 10).
    if (isAndroid) { this.deviceMessage = 'Experiencia para Android'; }
  }
  get courses(): readonly Course[] { return this.catalog.search(this.query); }
  open(id: number): void { this.router.navigate(['/cursos', id]); }
  trackById(_index: number, course: Course): number { return course.id; }
}
