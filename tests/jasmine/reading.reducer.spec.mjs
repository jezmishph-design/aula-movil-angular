import '@angular/compiler';
import { readingReducer, readNow, removeReading, setReadingStatus, restoreReading,
  initialReadingState, selectReadingCourses, selectReadingCount } from '../../.test-build/shared/reading.store.js';
const course = Object.freeze({ id: 1, title: 'Angular', category: 'Angular', level: 'Inicial', minutes: 30,
  description: 'Curso de prueba', objective: 'Aprender', lessons: Object.freeze([]) });
describe('Redux: readingReducer', () => {
  it('devuelve el estado inicial ante una acción desconocida', () => {
    expect(readingReducer(undefined, { type: 'desconocida' })).toEqual(initialReadingState);
  });
  it('agrega un curso como pendiente sin mutar el estado anterior', () => {
    const original = Object.freeze({ entries: Object.freeze([]) });
    const next = readingReducer(original, readNow({ course }));
    expect(next.entries).toEqual([{ course, status: 'pending' }]);
    expect(original.entries.length).toBe(0);
    expect(next).not.toBe(original);
  });
  it('evita duplicados por id aunque el objeto del curso sea distinto', () => {
    const state = readingReducer(undefined, readNow({ course }));
    expect(readingReducer(state, readNow({ course: { ...course, title: 'Otro título' } }))).toBe(state);
  });
  it('cambia solo el estado del curso seleccionado sin mutar los anteriores', () => {
    const first = readingReducer(undefined, readNow({ course }));
    const state = readingReducer(first, readNow({ course: { ...course, id: 2 } }));
    Object.freeze(state.entries[0]); Object.freeze(state.entries[1]); Object.freeze(state.entries); Object.freeze(state);
    const next = readingReducer(state, setReadingStatus({ id: 1, status: 'reading' }));
    expect(next.entries[0].status).toBe('reading');
    expect(state.entries[0].status).toBe('pending');
    expect(next.entries[1]).toBe(state.entries[1]);
  });
  it('rechaza un estado de lectura inválido recibido en tiempo de ejecución', () => {
    const state = readingReducer(undefined, readNow({ course }));
    expect(readingReducer(state, setReadingStatus({ id: 1, status: 'inexistente' }))).toBe(state);
  });
  it('quita solo el curso indicado', () => {
    const state = readingReducer(readingReducer(undefined, readNow({ course })), readNow({ course: { ...course, id: 2 } }));
    expect(readingReducer(state, removeReading({ id: 1 })).entries.map(e => e.course.id)).toEqual([2]);
    expect(state.entries.length).toBe(2);
  });
  it('restaura las lecturas persistidas y conserva su estado', () => {
    const entries = [{ course, status: 'finished' }];
    expect(readingReducer(undefined, restoreReading({ entries })).entries).toEqual(entries);
  });
  it('los selectores calculan cursos y cantidad desde el estado del Store', () => {
    const state = { reading: readingReducer(undefined, readNow({ course })) };
    expect(selectReadingCourses(state)).toEqual([course]);
    expect(selectReadingCount(state)).toBe(1);
  });
});
