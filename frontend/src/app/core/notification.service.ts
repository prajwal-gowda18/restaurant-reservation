import { Injectable, signal } from '@angular/core';

export interface Toast { id: number; kind: 'success' | 'danger'; text: string; }

@Injectable({ providedIn: 'root' })
export class NotificationService {
  toasts = signal<Toast[]>([]);
  private next = 1;

  success(text: string) { this.push('success', text); }
  error(text: string) { this.push('danger', text); }

  dismiss(id: number) { this.toasts.update(t => t.filter(x => x.id !== id)); }

  private push(kind: Toast['kind'], text: string) {
    const id = this.next++;
    this.toasts.update(t => [...t, { id, kind, text }]);
    setTimeout(() => this.dismiss(id), 6000);
  }
}
