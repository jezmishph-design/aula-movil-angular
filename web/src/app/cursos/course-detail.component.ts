import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { CatalogService } from '@shared/catalog.service';
import { Course } from '@shared/course.model';
@Component({ selector: 'app-course-detail', templateUrl: './course-detail.component.html' })
export class CourseDetailComponent implements OnInit, OnDestroy {
  course?: Course;
  note = '';
  savedNote = '';
  saveNote(): void {
    if (this.course && this.catalog.saveNote(this.course.id, this.note)) {
      this.note = this.catalog.noteFor(this.course.id);
      this.savedNote = this.note;
    }
  }
  private readonly destroyed$ = new Subject<void>();
  constructor(public readonly catalog: CatalogService, private readonly route: ActivatedRoute) {}
  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntil(this.destroyed$)).subscribe(params => {
      this.course = this.catalog.find(Number(params.get('id')));
      this.note = this.course ? this.catalog.noteFor(this.course.id) : '';
      this.savedNote = this.note;
    });
  }
  ngOnDestroy(): void { this.destroyed$.next(); this.destroyed$.complete(); }
}
