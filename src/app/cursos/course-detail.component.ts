import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { RouterExtensions } from '@nativescript/angular';
import { Subject, takeUntil } from 'rxjs';
import { CatalogService } from '@shared/catalog.service';
import { Course } from '@shared/course.model';
import { CourseFeedbackService } from './course-feedback.service';
import { openDrawer } from './drawer';
@Component({ selector: 'ns-course-detail', templateUrl: './course-detail.component.html', styleUrls: ['./courses.css'] })
export class CourseDetailComponent implements OnInit, OnDestroy {
  course?: Course;
  note = '';
  savedNote = '';
  saveNote(): void {
    if (this.course && this.catalog.saveNote(this.course.id, this.note)) {
      this.note = this.catalog.noteFor(this.course.id);
      this.savedNote = this.note;
      this.feedback.notify('Nota de aprendizaje guardada');
    }
  }
  readonly openDrawer = openDrawer;
  private readonly destroyed$ = new Subject<void>();
  constructor(public readonly catalog: CatalogService, private readonly route: ActivatedRoute, private readonly router: RouterExtensions, public readonly feedback: CourseFeedbackService) {}
  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntil(this.destroyed$)).subscribe(params => {
      this.course = this.catalog.find(Number(params.get('id')));
      this.note = this.course ? this.catalog.noteFor(this.course.id) : '';
      this.savedNote = this.note;
    });
  }
  back(): void { this.router.navigate(['/cursos']); }
  ngOnDestroy(): void { this.destroyed$.next(); this.destroyed$.complete(); }
}
