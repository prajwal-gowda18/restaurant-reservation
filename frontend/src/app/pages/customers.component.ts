import { Component, inject } from '@angular/core';
import { ReactiveFormsModule, Validators } from '@angular/forms';
import { CustomerService } from '../core/api.service';
import { MasterPage } from '../core/master-page';
import { Customer } from '../core/models';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';
import { Column, DataTableComponent } from '../shared/data-table.component';
import { FieldErrorComponent } from '../shared/field-error.component';

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [ReactiveFormsModule, DataTableComponent, FieldErrorComponent, ConfirmDialogComponent],
  template: `
    <header class="page-head">
      <div><h1>Customers</h1><p>Register guests once, then book them in seconds.</p></div>
      <button class="btn btn-primary" (click)="add()">Register customer</button>
    </header>

    @if (editing) {
      <form class="panel" [formGroup]="form" (ngSubmit)="save()" novalidate>
        <h2>{{ editId == null ? 'New customer' : 'Edit customer' }}</h2>
        <div class="row g-3">
          <div class="col-md-4">
            <label class="form-label" for="customerName">Full name</label>
            <input id="customerName" class="form-control" formControlName="customerName" maxlength="80"
                   [class.is-invalid]="form.get('customerName')?.invalid && form.get('customerName')?.touched">
            <app-field-error [control]="form.get('customerName')" label="Full name"></app-field-error>
          </div>
          <div class="col-md-4">
            <label class="form-label" for="phone">Phone</label>
            <input id="phone" class="form-control" formControlName="phone" inputmode="tel" placeholder="9876543210"
                   [class.is-invalid]="form.get('phone')?.invalid && form.get('phone')?.touched">
            <app-field-error [control]="form.get('phone')" label="Phone"></app-field-error>
          </div>
          <div class="col-md-4">
            <label class="form-label" for="email">Email (optional)</label>
            <input id="email" class="form-control" type="email" formControlName="email"
                   [class.is-invalid]="form.get('email')?.invalid && form.get('email')?.touched">
            <app-field-error [control]="form.get('email')" label="Email"></app-field-error>
          </div>
          <div class="col-12">
            <label class="form-label" for="notes">Notes (allergies, seating preferences)</label>
            <input id="notes" class="form-control" formControlName="notes" maxlength="255">
            <app-field-error [control]="form.get('notes')" label="Notes"></app-field-error>
          </div>
        </div>
        <div class="mt-3 d-flex gap-2">
          <button class="btn btn-primary" [disabled]="saving">Save customer</button>
          <button type="button" class="btn btn-outline-secondary" (click)="cancel()">Cancel</button>
        </div>
      </form>
    }

    @if (selected && !editing) {
      <div class="panel">
        <h2>{{ selected.customerName }}</h2>
        <dl class="details">
          <dt>Phone</dt><dd>{{ selected.phone }}</dd>
          <dt>Email</dt><dd>{{ selected.email || 'None' }}</dd>
          <dt>Notes</dt><dd>{{ selected.notes || 'None' }}</dd>
        </dl>
      </div>
    }

    <div class="panel">
      <app-data-table [columns]="columns" [rows]="rows" [loading]="loading"
        (view)="view($event)" (edit)="edit($event)" (remove)="askDelete($event)"></app-data-table>
    </div>

    <app-confirm-dialog [open]="!!toDelete" title="Delete this customer?"
      message="Customers with reservations cannot be deleted."
      (confirmed)="confirmDelete()" (cancelled)="toDelete = null"></app-confirm-dialog>
  `
})
export class CustomersComponent extends MasterPage<Customer> {
  noun = 'Customer';
  service = inject(CustomerService);
  form = this.fb.group({
    customerName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
    phone: ['', [Validators.required, Validators.pattern(/^\+?[0-9]{7,15}$/)]],
    email: ['', [Validators.email, Validators.maxLength(100)]],
    notes: ['', [Validators.maxLength(255)]]
  });
  columns: Column<Customer>[] = [
    { header: 'Name', value: r => r.customerName },
    { header: 'Phone', value: r => r.phone },
    { header: 'Email', value: r => r.email },
    { header: 'Notes', value: r => r.notes }
  ];
  protected idOf(r: Customer) { return r.customerId!; }
  protected override blank() { return { customerName: '', phone: '', email: '', notes: '' }; }
  protected override toForm(r: Customer) { return { ...r, email: r.email ?? '', notes: r.notes ?? '' }; }
  protected override toPayload(v: any): Customer { return { ...v, email: v.email || undefined, notes: v.notes || undefined }; }
}
