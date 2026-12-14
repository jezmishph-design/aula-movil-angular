import { AbstractControl, ValidationErrors } from '@angular/forms';

// Regla compartida con la directiva y el servicio: los espacios no cuentan como contenido.
export function learningNoteErrors(value: unknown): ValidationErrors | null {
  const text = String(value ?? '').trim();
  if (!text) return value ? { learningNote: { reason: 'blank' } } : null;
  return text.length < 5 || text.length > 160
    ? { learningNote: { min: 5, max: 160, actual: text.length } } : null;
}
export function validateLearningNote(control: AbstractControl): ValidationErrors | null {
  return learningNoteErrors(control.value);
}
