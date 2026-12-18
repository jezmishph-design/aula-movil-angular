import { CourseSharingService } from '../course-sharing.service';
import { courseShareText } from '@shared/course-share';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { finalize, Subject, Subscription, takeUntil } from 'rxjs';
import { CatalogService } from '@shared/catalog.service';
import { Course } from '@shared/course.model';
import { CourseDetailsService } from '@shared/course-details.service';
import { FavoriteCommandsService } from '@shared/favorite-commands.service';
@Component({ selector: 'app-course-detail', templateUrl: './course-detail.component.html' })
export class CourseDetailComponent implements OnInit, OnDestroy {
  course?: Course;
  note = '';
  savedNote = '';
  noteMessage = '';
  favoriteMessage = '';
  shareMessage = '';
  sharePreview = '';
  sharing = false;
  error = '';
  loading = false;
  private id = 0;
  private request?: Subscription;
  private readonly destroyed$ = new Subject<void>();

  constructor(public readonly catalog: CatalogService, private readonly route: ActivatedRoute,
    private readonly details: CourseDetailsService, private readonly favorites: FavoriteCommandsService, private readonly sharingService: CourseSharingService) {}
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
  async shareCourse(): Promise<void> {
    if (!this.course || this.sharing) return;
    this.sharing = true;
    this.sharePreview = courseShareText(this.course);
    try { this.shareMessage = await this.sharingService.share(this.course); }
    finally { this.sharing = false; }
  }
  favorite(): void { if (this.course) this.favorites.toggle(this.course.id).pipe(takeUntil(this.destroyed$)).subscribe(result => { this.favoriteMessage = result.message; }); }
  ngOnDestroy(): void { this.request?.unsubscribe(); this.destroyed$.next(); this.destroyed$.complete(); }
}
