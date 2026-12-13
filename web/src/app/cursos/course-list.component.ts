import { Component } from '@angular/core';
import { CatalogService } from '@shared/catalog.service';
import { Course } from '@shared/course.model';
@Component({ selector: 'app-course-list', templateUrl: './course-list.component.html' })
export class CourseListComponent {
  query = '';
  constructor(public readonly catalog: CatalogService) {}
  get courses(): readonly Course[] { return this.catalog.search(this.query); }
  trackById(_index: number, course: Course): number { return course.id; }
}
