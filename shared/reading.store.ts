import { Action, createAction, createFeatureSelector, createReducer, createSelector, on, props } from '@ngrx/store';
import { Course } from './course.model';
export type ReadingStatus = 'pending' | 'reading' | 'finished';
export interface ReadingEntry { readonly course: Course; readonly status: ReadingStatus; }
export interface ReadingState { readonly entries: readonly ReadingEntry[]; }
export interface AppState { readonly reading: ReadingState; }
export const READING_LABELS: Record<ReadingStatus, string> = { pending: 'Pendiente', reading: 'En lectura', finished: 'Finalizado' };
export const readNow = createAction('[Favoritos] Leer ahora', props<{ course: Course }>());
export const removeReading = createAction('[Inicio] Quitar lectura', props<{ id: number }>());
export const setReadingStatus = createAction('[Inicio] Cambiar estado', props<{ id: number; status: ReadingStatus }>());
export const restoreReading = createAction('[Persistencia] Restaurar lecturas', props<{ entries: readonly ReadingEntry[] }>());
export const initialReadingState: ReadingState = { entries: [] };
const reducer = createReducer(initialReadingState,
  on(readNow, (state, { course }) => state.entries.some(entry => entry.course.id === course.id) ? state : { entries: [...state.entries, { course, status: 'pending' as const }] }),
  on(removeReading, (state, { id }) => ({ entries: state.entries.filter(entry => entry.course.id !== id) })),
  on(setReadingStatus, (state, { id, status }) => !['pending','reading','finished'].includes(status) ? state : {
    entries: state.entries.map(entry => entry.course.id === id ? { ...entry, status } : entry)
  }),
  on(restoreReading, (_state, { entries }) => ({ entries }))
);
export function readingReducer(state: ReadingState | undefined, action: Action): ReadingState { return reducer(state, action); }
export const selectReadingState = createFeatureSelector<ReadingState>('reading');
export const selectReadingEntries = createSelector(selectReadingState, state => state.entries);
export const selectReadingCourses = createSelector(selectReadingEntries, entries => entries.map(entry => entry.course));
export const selectReadingCount = createSelector(selectReadingEntries, entries => entries.length);
