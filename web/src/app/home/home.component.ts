import { Component } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { AppState, removeReading, READING_LABELS, ReadingEntry, ReadingStatus, selectReadingEntries, setReadingStatus } from '@shared/reading.store';
import { SettingsService } from '@shared/settings.service';
import { ReadingPersistenceService } from '@shared/reading-persistence.service';
import { Course } from '@shared/course.model';
@Component({ selector: 'app-home', templateUrl: './home.component.html' })
export class HomeComponent {
  readonly labels = READING_LABELS;
  readonly reading$: Observable<readonly ReadingEntry[]>;
  constructor(private readonly store: Store<AppState>, public readonly settings: SettingsService, public readonly persistence: ReadingPersistenceService) {
    this.reading$ = this.store.select(selectReadingEntries);
  }
  status(id: number, status: ReadingStatus): void { this.store.dispatch(setReadingStatus({ id, status })); }
  remove(id: number): void { this.store.dispatch(removeReading({ id })); }
}
