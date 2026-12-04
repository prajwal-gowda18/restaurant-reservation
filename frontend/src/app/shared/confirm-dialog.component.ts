import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  template: `
    @if (open) {
      <div class="modal-backdrop fade show"></div>
      <div class="modal d-block" tabindex="-1" role="dialog" aria-modal="true" (keydown.escape)="cancelled.emit()">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-body pt-4"><h2 class="h5">{{ title }}</h2><p class="mb-0">{{ message }}</p></div>
            <div class="modal-footer border-0">
              <button class="btn btn-outline-secondary" (click)="cancelled.emit()">Keep it</button>
              <button class="btn btn-danger" (click)="confirmed.emit()">{{ confirmLabel }}</button>
            </div>
          </div>
        </div>
      </div>
    }
  `
})
export class ConfirmDialogComponent {
  @Input() open = false;
  @Input() title = 'Are you sure?';
  @Input() message = '';
  @Input() confirmLabel = 'Delete';
  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();
}
