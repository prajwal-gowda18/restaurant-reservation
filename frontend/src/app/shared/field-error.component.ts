import { Component, Input } from '@angular/core';
import { AbstractControl } from '@angular/forms';

@Component({
  selector: 'app-field-error',
  standalone: true,
  template: `@if (message) { <div class="invalid-feedback d-block">{{ message }}</div> }`
})
export class FieldErrorComponent {
  @Input() control: AbstractControl | null = null;
  @Input() label = 'This field';

  get message(): string {
    const c = this.control;
    if (!c || !c.invalid || !(c.touched || c.dirty)) return '';
    const e = c.errors ?? {};
    if (e['required']) return `${this.label} is required.`;
    if (e['maxlength']) return `${this.label} can be at most ${e['maxlength'].requiredLength} characters.`;
    if (e['minlength']) return `${this.label} must be at least ${e['minlength'].requiredLength} characters.`;
    if (e['min']) return `${this.label} must be at least ${e['min'].min}.`;
    if (e['max']) return `${this.label} can be at most ${e['max'].max}.`;
    if (e['email']) return 'Enter a valid email address.';
    if (e['pattern']) return `${this.label} is not in the expected format.`;
    return `${this.label} is not valid.`;
  }
}
