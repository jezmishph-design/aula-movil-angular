import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { finalize, Subject, Subscription, takeUntil } from 'rxjs';
import { CatalogService } from '@shared/catalog.service';
import { Course } from '@shared/course.model';
import { CourseDetailsService } from '@shared/course-details.service';
import { RouterExtensions } from '@nativescript/angular';
import { CourseFeedbackService } from './course-feedback.service';
import { openDrawer } from './drawer';
@Component({ selector: 'ns-course-detail', templateUrl: './course-detail.component.html', styleUrls: ['./courses.css'] })
export class CourseDetailComponent implements OnInit, OnDestroy {
  course?: Course;
  note = '';
  savedNote = '';
  noteMessage = '';
  favoriteMessage = '';
  error = '';
  loading = false;
  private id = 0;
  private request?: Subscription;
  private readonly destroyed$ = new Subject<void>();
  readonly openDrawer = openDrawer;
  constructor(public readonly catalog: CatalogService, private readonly route: ActivatedRoute,
    private readonly details: CourseDetailsService, private readonly router: RouterExtensions, public readonly feedback: CourseFeedbackService) {}
  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntil(this.destroyed$)).subscribe(params => { this.id = Number(params.get('id')); this.load(); });
  }
  load(): void {
    this.request?.unsubscribe();
    this.course = undefined;
    this.error = '';
    this.favoriteMessage = '';
    this.loading = true;
    this.request = this.details.load(this.id).pipe(finalize(() => { this.loading = false; })).subscribe(state => {
      this.course = state.course;
      this.error = state.error;
      this.note = this.course ? this.catalog.noteFor(this.course.id) : '';
      this.savedNote = this.note;
      this.noteMessage = '';
    });
  }
  saveNote(): void {
    if (this.course && this.catalog.saveNote(this.course.id, this.note)) {
      this.note = this.catalog.noteFor(this.course.id);
      this.savedNote = this.note;
      this.noteMessage = 'Nota de aprendizaje guardada en este dispositivo.';
    } else this.noteMessage = 'No se pudo guardar la nota. Revisa el texto e intenta de nuevo.';
  }
  back(): void { void this.router.navigate(['/cursos']); }
  ngOnDestroy(): void { this.request?.unsubscribe(); this.destroyed$.next(); this.destroyed$.complete(); }
}
