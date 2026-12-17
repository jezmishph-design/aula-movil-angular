import { Action, createAction, createFeatureSelector, createReducer, createSelector, on, props } from '@ngrx/store';
import { Course } from './course.model';
// Patrón Redux con NgRx: actions -> reducer puro -> Store -> select -> vista.
export interface ReadingState { readonly items: readonly Course[]; }
export interface AppState { readonly reading: ReadingState; }
export const readNow = createAction('[Favoritos] Leer ahora', props<{ course: Course }>());
export const removeReading = createAction('[Inicio] Quitar lectura', props<{ id: number }>());
export const initialReadingState: ReadingState = { items: [] };
const reducer = createReducer(initialReadingState,
  on(readNow, (state, { course }) => state.items.some(item => item.id === course.id) ? state : { items: [...state.items, course] }),
  on(removeReading, (state, { id }) => ({ items: state.items.filter(item => item.id !== id) }))
);
export function readingReducer(state: ReadingState | undefined, action: Action): ReadingState { return reducer(state, action); }
export const selectReadingState = createFeatureSelector<ReadingState>('reading');
export const selectReadingCourses = createSelector(selectReadingState, state => state.items);
export const selectReadingCount = createSelector(selectReadingCourses, courses => courses.length);
