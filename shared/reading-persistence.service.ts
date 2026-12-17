import { Inject, Injectable, OnDestroy, Optional } from '@angular/core';
import { CatalogService } from './catalog.service';
import { Store } from '@ngrx/store';
import { BehaviorSubject, skip, Subscription } from 'rxjs';
import { APP_SETTINGS, KeyValueStorage } from './settings.service';
import { AppState, ReadingEntry, ReadingStatus, restoreReading, selectReadingEntries } from './reading.store';
import { copyCourse, isCourse } from './course.validation';
@Injectable({ providedIn: 'root' })
export class ReadingPersistenceService implements OnDestroy {
  private subscription?: Subscription;
  private latest: readonly ReadingEntry[] = [];
  private readonly warningSubject = new BehaviorSubject('');
  readonly warning$ = this.warningSubject.asObservable();
  constructor(@Inject(Store) private readonly store: Store<AppState>, @Inject(APP_SETTINGS) private readonly storage: KeyValueStorage,
    @Optional() @Inject(CatalogService) private readonly catalog: CatalogService | null = null) {}
  start(): void {
    if (this.subscription) return;
    try {
      const data = JSON.parse(this.storage.get('aula-reading-v1') ?? '{"version":1,"entries":[]}');
      if (data.version !== 1 || !Array.isArray(data.entries)) throw new Error('Formato inválido');
      const unique = new Map<number, ReadingEntry>();
      for (const entry of data.entries) {
        if (entry && isCourse(entry.course) && ['pending','reading','finished'].includes(entry.status)) {
          unique.set(entry.course.id, { course: copyCourse(entry.course), status: entry.status as ReadingStatus });
        }
      }
      this.latest = [...unique.values()];
      this.catalog?.cacheCourses(this.latest.map(entry => entry.course));
      this.store.dispatch(restoreReading({ entries: this.latest }));
    } catch { this.warningSubject.next('No se pudieron recuperar las lecturas guardadas. La lista comienza vacía.'); }
    // La E/S permanece fuera del reducer. Omitir la emisión inicial evita sobrescribir datos al arrancar.
    this.subscription = this.store.select(selectReadingEntries).pipe(skip(1)).subscribe(entries => { this.latest = entries; this.retry(); });
  }
  retry(): boolean {
    try { this.storage.set('aula-reading-v1', JSON.stringify({ version: 1, entries: this.latest })); this.warningSubject.next(''); return true; }
    catch { this.warningSubject.next('La lista cambió, pero no se pudo guardar para la próxima sesión. Reintenta el guardado.'); return false; }
  }
  ngOnDestroy(): void { this.subscription?.unsubscribe(); }
}
export function initializeReading(service: ReadingPersistenceService): () => void { return () => service.start(); }
