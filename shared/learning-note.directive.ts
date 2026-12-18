import { Directive, forwardRef } from '@angular/core';
import { NG_VALIDATORS } from '@angular/forms';
import type { AbstractControl, ValidationErrors, Validator } from '@angular/forms';
import { validateLearningNote } from './learning-note.validator';

@Directive({
  selector: '[appLearningNote]',
  standalone: true,
  providers: [{ provide: NG_VALIDATORS, useExisting: forwardRef(() => LearningNoteDirective), multi: true }]
})
export class LearningNoteDirective implements Validator {
  validate(control: AbstractControl): ValidationErrors | null { return validateLearningNote(control); }
}
