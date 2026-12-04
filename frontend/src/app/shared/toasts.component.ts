import { Component, inject } from '@angular/core';
import { NotificationService } from '../core/notification.service';

@Component({
  selector: 'app-toasts',
  standalone: true,
  template: `
    <div class="toast-container position-fixed bottom-0 end-0 p-3" aria-live="polite">
      @for (t of notify.toasts(); track t.id) {
        <div class="toast show align-items-center text-bg-{{ t.kind }} border-0 mb-2" role="status">
          <div class="d-flex">
            <div class="toast-body">{{ t.text }}</div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" aria-label="Dismiss" (click)="notify.dismiss(t.id)"></button>
          </div>
        </div>
      }
    </div>
  `
})
export class ToastsComponent { notify = inject(NotificationService); }
