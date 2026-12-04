import { Component, Input } from '@angular/core';

const COLOURS: Record<string, string> = {
  AVAILABLE: 'success', ACTIVE: 'success', BOOKED: 'primary', CHECKED_IN: 'warning',
  OCCUPIED: 'warning', COMPLETED: 'secondary', CANCELLED: 'danger', INACTIVE: 'danger', UNAVAILABLE: 'danger'
};

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `<span class="badge text-bg-{{ colour }}">{{ label }}</span>`
})
export class StatusBadgeComponent {
  @Input() status: string | number | null | undefined = '';
  get colour() { return COLOURS[String(this.status)] ?? 'light'; }
  get label() {
    const s = String(this.status ?? '').toLowerCase().replace(/_/g, ' ');
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
}
