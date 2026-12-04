import { Component, inject } from '@angular/core';
import { ReactiveFormsModule, Validators } from '@angular/forms';
import { MenuCategoryService, MenuItemService } from '../core/api.service';
import { MasterPage } from '../core/master-page';
import { MenuCategory, MenuItem } from '../core/models';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';
import { Column, DataTableComponent } from '../shared/data-table.component';
import { FieldErrorComponent } from '../shared/field-error.component';
import { StatusBadgeComponent } from '../shared/status-badge.component';

const DIET: Record<string, string> = { VEG: 'Vegetarian', NON_VEG: 'Non-vegetarian', VEGAN: 'Vegan', EGG: 'Contains egg' };

@Component({
  selector: 'app-menu-items',
  standalone: true,
  imports: [ReactiveFormsModule, DataTableComponent, FieldErrorComponent, ConfirmDialogComponent, StatusBadgeComponent],
  template: `
    <header class="page-head">
      <div><h1>Menu items</h1><p>Dishes, prices and what the kitchen can serve today.</p></div>
      <button class="btn btn-primary" (click)="add()">Add item</button>
    </header>

    @if (editing) {
      <form class="panel" [formGroup]="form" (ngSubmit)="save()" novalidate>
        <h2>{{ editId == null ? 'New menu item' : 'Edit menu item' }}</h2>
        <div class="row g-3">
          <div class="col-md-3">
            <label class="form-label" for="itemCode">Item code</label>
            <input id="itemCode" class="form-control" formControlName="itemCode" maxlength="20"
                   [class.is-invalid]="form.get('itemCode')?.invalid && form.get('itemCode')?.touched">
            <app-field-error [control]="form.get('itemCode')" label="Item code"></app-field-error>
          </div>
          <div class="col-md-5">
            <label class="form-label" for="itemName">Item name</label>
            <input id="itemName" class="form-control" formControlName="itemName" maxlength="100"
                   [class.is-invalid]="form.get('itemName')?.invalid && form.get('itemName')?.touched">
            <app-field-error [control]="form.get('itemName')" label="Item name"></app-field-error>
          </div>
          <div class="col-md-4">
            <label class="form-label" for="categoryId">Category</label>
            <select id="categoryId" class="form-select" formControlName="categoryId"
                    [class.is-invalid]="form.get('categoryId')?.invalid && form.get('categoryId')?.touched">
              <option [ngValue]="null" disabled>Choose a category</option>
              @for (c of categories; track c.categoryId) {
                <option [value]="c.categoryId">{{ c.categoryName }}{{ c.active ? '' : ' (inactive)' }}</option>
              }
            </select>
            <app-field-error [control]="form.get('categoryId')" label="Category"></app-field-error>
          </div>
          <div class="col-md-4">
            <label class="form-label" for="price">Price</label>
            <input id="price" class="form-control" type="number" step="0.01" formControlName="price"
                   [class.is-invalid]="form.get('price')?.invalid && form.get('price')?.touched">
            <app-field-error [control]="form.get('price')" label="Price"></app-field-error>
          </div>
          <div class="col-md-4">
            <label class="form-label" for="dietaryLabel">Dietary label</label>
            <select id="dietaryLabel" class="form-select" formControlName="dietaryLabel">
              @for (d of dietOptions; track d.value) { <option [value]="d.value">{{ d.label }}</option> }
            </select>
          </div>
          <div class="col-md-4">
            <label class="form-label" for="availabilityStatus">Availability</label>
            <select id="availabilityStatus" class="form-select" formControlName="availabilityStatus">
              <option value="AVAILABLE">Available</option>
              <option value="UNAVAILABLE">Unavailable</option>
            </select>
          </div>
        </div>
        <div class="mt-3 d-flex gap-2">
          <button class="btn btn-primary" [disabled]="saving">Save item</button>
          <button type="button" class="btn btn-outline-secondary" (click)="cancel()">Cancel</button>
        </div>
      </form>
    }

    @if (selected && !editing) {
      <div class="panel">
        <h2>{{ selected.itemName }}</h2>
        <dl class="details">
          <dt>Code</dt><dd>{{ selected.itemCode }}</dd>
          <dt>Category</dt><dd>{{ selected.category.categoryName }}</dd>
          <dt>Price</dt><dd>{{ money(selected.price) }}</dd>
          <dt>Dietary label</dt><dd>{{ diet(selected.dietaryLabel) }}</dd>
          <dt>Availability</dt><dd><app-status-badge [status]="selected.availabilityStatus"></app-status-badge></dd>
        </dl>
      </div>
    }

    <div class="panel">
      <app-data-table [columns]="columns" [rows]="rows" [loading]="loading"
        (view)="view($event)" (edit)="edit($event)" (remove)="askDelete($event)"></app-data-table>
    </div>

    <app-confirm-dialog [open]="!!toDelete" title="Delete this menu item?"
      message="This removes the item from the menu permanently."
      (confirmed)="confirmDelete()" (cancelled)="toDelete = null"></app-confirm-dialog>
  `
})
export class MenuItemsComponent extends MasterPage<MenuItem> {
  noun = 'Menu item';
  service = inject(MenuItemService);
  private categoryService = inject(MenuCategoryService);
  categories: MenuCategory[] = [];
  dietOptions = Object.entries(DIET).map(([value, label]) => ({ value, label }));

  form = this.fb.group({
    itemCode: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9-]{2,20}$/)]],
    itemName: ['', [Validators.required, Validators.maxLength(100)]],
    categoryId: [null as number | null, [Validators.required]],
    price: [null as number | null, [Validators.required, Validators.min(0.01), Validators.max(99999.99)]],
    dietaryLabel: ['VEG', [Validators.required]],
    availabilityStatus: ['AVAILABLE', [Validators.required]]
  });

  columns: Column<MenuItem>[] = [
    { header: 'Code', value: r => r.itemCode },
    { header: 'Name', value: r => r.itemName },
    { header: 'Category', value: r => r.category?.categoryName },
    { header: 'Price', value: r => this.money(r.price) },
    { header: 'Diet', value: r => this.diet(r.dietaryLabel) },
    { header: 'Availability', value: r => r.availabilityStatus, badge: true }
  ];

  money(v: number) { return Number(v).toFixed(2); }
  diet(v: string) { return DIET[v] ?? v; }

  protected idOf(r: MenuItem) { return r.menuItemId!; }
  protected override loadExtras() { this.categoryService.getAll().subscribe(c => (this.categories = c)); }
  protected override blank() {
    return { itemCode: '', itemName: '', categoryId: null, price: null, dietaryLabel: 'VEG', availabilityStatus: 'AVAILABLE' };
  }
  protected override toForm(r: MenuItem) { return { ...r, categoryId: r.category.categoryId }; }
  protected override toPayload(v: any): MenuItem {
    const { categoryId, ...rest } = v;
    return { ...rest, price: Number(v.price), category: { categoryId: Number(categoryId) } };
  }
}
