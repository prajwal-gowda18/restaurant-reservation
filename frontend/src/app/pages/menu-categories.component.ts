import { Component, inject } from '@angular/core';
import { ReactiveFormsModule, Validators } from '@angular/forms';
import { MenuCategoryService } from '../core/api.service';
import { MasterPage } from '../core/master-page';
import { MenuCategory } from '../core/models';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';
import { Column, DataTableComponent } from '../shared/data-table.component';
import { FieldErrorComponent } from '../shared/field-error.component';
import { StatusBadgeComponent } from '../shared/status-badge.component';

@Component({
  selector: 'app-menu-categories',
  standalone: true,
  imports: [ReactiveFormsModule, DataTableComponent, FieldErrorComponent, ConfirmDialogComponent, StatusBadgeComponent],
  template: `
    <header class="page-head">
      <div><h1>Menu categories</h1><p>Group dishes so the menu stays easy to scan.</p></div>
      <button class="btn btn-primary" (click)="add()">Add category</button>
    </header>

    @if (editing) {
      <form class="panel" [formGroup]="form" (ngSubmit)="save()" novalidate>
        <h2>{{ editId == null ? 'New category' : 'Edit category' }}</h2>
        <div class="row g-3">
          <div class="col-md-6">
            <label class="form-label" for="categoryName">Category name</label>
            <input id="categoryName" class="form-control" formControlName="categoryName" maxlength="60"
                   [class.is-invalid]="form.get('categoryName')?.invalid && form.get('categoryName')?.touched">
            <app-field-error [control]="form.get('categoryName')" label="Category name"></app-field-error>
          </div>
          <div class="col-md-6">
            <label class="form-label" for="description">Description</label>
            <input id="description" class="form-control" formControlName="description" maxlength="255">
            <app-field-error [control]="form.get('description')" label="Description"></app-field-error>
          </div>
          <div class="col-12 form-check ms-2">
            <input id="active" class="form-check-input" type="checkbox" formControlName="active">
            <label class="form-check-label" for="active">Active (inactive categories cannot receive new items)</label>
          </div>
        </div>
        <div class="mt-3 d-flex gap-2">
          <button class="btn btn-primary" [disabled]="saving">Save category</button>
          <button type="button" class="btn btn-outline-secondary" (click)="cancel()">Cancel</button>
        </div>
      </form>
    }

    @if (selected && !editing) {
      <div class="panel">
        <h2>{{ selected.categoryName }}</h2>
        <dl class="details">
          <dt>Description</dt><dd>{{ selected.description || 'None' }}</dd>
          <dt>Status</dt><dd><app-status-badge [status]="selected.active ? 'ACTIVE' : 'INACTIVE'"></app-status-badge></dd>
        </dl>
      </div>
    }

    <div class="panel">
      <app-data-table [columns]="columns" [rows]="rows" [loading]="loading"
        (view)="view($event)" (edit)="edit($event)" (remove)="askDelete($event)"></app-data-table>
    </div>

    <app-confirm-dialog [open]="!!toDelete" title="Delete this category?"
      message="Categories that still have items cannot be deleted. Mark them inactive instead."
      (confirmed)="confirmDelete()" (cancelled)="toDelete = null"></app-confirm-dialog>
  `
})
export class MenuCategoriesComponent extends MasterPage<MenuCategory> {
  noun = 'Category';
  service = inject(MenuCategoryService);
  form = this.fb.group({
    categoryName: ['', [Validators.required, Validators.maxLength(60)]],
    description: ['', [Validators.maxLength(255)]],
    active: [true]
  });
  columns: Column<MenuCategory>[] = [
    { header: 'Name', value: r => r.categoryName },
    { header: 'Description', value: r => r.description },
    { header: 'Status', value: r => (r.active ? 'ACTIVE' : 'INACTIVE'), badge: true }
  ];
  protected idOf(r: MenuCategory) { return r.categoryId!; }
  protected override blank() { return { categoryName: '', description: '', active: true }; }
}
