import { NgTemplateOutlet } from '@angular/common';
import { Component, EventEmitter, Input, Output, TemplateRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { StatusBadgeComponent } from './status-badge.component';

export interface Column<T = any> {
  header: string;
  value: (row: T) => string | number | null | undefined;
  badge?: boolean;
}

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [FormsModule, NgTemplateOutlet, StatusBadgeComponent],
  template: `
    <div class="mb-3" style="max-width: 360px">
      <input class="form-control" type="search" placeholder="Search this list" aria-label="Search this list" [(ngModel)]="term">
    </div>
    @if (loading) {
      <div class="empty">Loading…</div>
    } @else if (filtered.length === 0) {
      <div class="empty">{{ rows.length === 0 ? emptyText : 'No records match your search.' }}</div>
    } @else {
      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead><tr>
            @for (c of columns; track c.header) { <th scope="col">{{ c.header }}</th> }
            <th scope="col" class="text-end">Actions</th>
          </tr></thead>
          <tbody>
            @for (r of filtered; track $index) {
              <tr>
                @for (c of columns; track c.header) {
                  <td>@if (c.badge) { <app-status-badge [status]="c.value(r)"></app-status-badge> } @else { {{ c.value(r) }} }</td>
                }
                <td class="text-end text-nowrap">
                  <button class="btn btn-sm btn-outline-secondary me-1" (click)="view.emit(r)">View</button>
                  @if (canEdit) { <button class="btn btn-sm btn-outline-primary me-1" (click)="edit.emit(r)">Edit</button> }
                  @if (rowActions) { <ng-container *ngTemplateOutlet="rowActions; context: { $implicit: r }"></ng-container> }
                  @if (canDelete) { <button class="btn btn-sm btn-outline-danger" (click)="remove.emit(r)">Delete</button> }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  `
})
export class DataTableComponent<T = any> {
  @Input() columns: Column<T>[] = [];
  @Input() rows: T[] = [];
  @Input() loading = false;
  @Input() canEdit = true;
  @Input() canDelete = true;
  @Input() emptyText = 'Nothing here yet. Add the first record to get started.';
  @Input() rowActions?: TemplateRef<any>;
  @Output() view = new EventEmitter<T>();
  @Output() edit = new EventEmitter<T>();
  @Output() remove = new EventEmitter<T>();
  term = '';

  get filtered(): T[] {
    const t = this.term.trim().toLowerCase();
    if (!t) return this.rows;
    return this.rows.filter(r => this.columns.some(c => String(c.value(r) ?? '').toLowerCase().includes(t)));
  }
}
