import { Component } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { AppState, removeReading, selectReadingCourses } from '@shared/reading.store';
import { SettingsService } from '@shared/settings.service';
import { Course } from '@shared/course.model';
@Component({ selector: 'app-home', templateUrl: './home.component.html' })
export class HomeComponent {
  readonly reading$: Observable<readonly Course[]>;
  constructor(private readonly store: Store<AppState>, public readonly settings: SettingsService) {
    this.reading$ = this.store.select(selectReadingCourses);
  }
  remove(id: number): void { this.store.dispatch(removeReading({ id })); }
}
