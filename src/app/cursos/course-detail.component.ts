import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { RouterExtensions } from '@nativescript/angular';
import { Subject, takeUntil } from 'rxjs';
import { CatalogService } from '@shared/catalog.service';
import { Course } from '@shared/course.model';
import { openDrawer } from './drawer';
@Component({ selector: 'ns-course-detail', templateUrl: './course-detail.component.html', styleUrls: ['./courses.css'] })
export class CourseDetailComponent implements OnInit, OnDestroy {
  course?: Course;
  readonly openDrawer = openDrawer;
  private readonly destroyed$ = new Subject<void>();
  constructor(public readonly catalog: CatalogService, private readonly route: ActivatedRoute, private readonly router: RouterExtensions) {}
  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntil(this.destroyed$)).subscribe(params => {
      this.course = this.catalog.find(Number(params.get('id')));
    });
  }
  back(): void { this.router.navigate(['/cursos']); }
  ngOnDestroy(): void { this.destroyed$.next(); this.destroyed$.complete(); }
}
