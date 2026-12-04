import { Component, inject } from '@angular/core';
import { ReactiveFormsModule, Validators } from '@angular/forms';
import { DiningTableService } from '../core/api.service';
import { MasterPage } from '../core/master-page';
import { DiningTable } from '../core/models';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';
import { Column, DataTableComponent } from '../shared/data-table.component';
import { FieldErrorComponent } from '../shared/field-error.component';
import { StatusBadgeComponent } from '../shared/status-badge.component';

@Component({
  selector: 'app-dining-tables',
  standalone: true,
  imports: [ReactiveFormsModule, DataTableComponent, FieldErrorComponent, ConfirmDialogComponent, StatusBadgeComponent],
  template: `
    <header class="page-head">
      <div><h1>Dining tables</h1><p>Seating capacity and sections for the floor plan.</p></div>
      <button class="btn btn-primary" (click)="add()">Add table</button>
    </header>

    @if (editing) {
      <form class="panel" [formGroup]="form" (ngSubmit)="save()" novalidate>
        <h2>{{ editId == null ? 'New table' : 'Edit table' }}</h2>
        <div class="row g-3">
          <div class="col-md-3">
            <label class="form-label" for="tableNumber">Table number</label>
            <input id="tableNumber" class="form-control" formControlName="tableNumber" maxlength="10"
                   [class.is-invalid]="form.get('tableNumber')?.invalid && form.get('tableNumber')?.touched">
            <app-field-error [control]="form.get('tableNumber')" label="Table number"></app-field-error>
          </div>
          <div class="col-md-3">
            <label class="form-label" for="seatingCapacity">Seats</label>
            <input id="seatingCapacity" class="form-control" type="number" formControlName="seatingCapacity"
                   [class.is-invalid]="form.get('seatingCapacity')?.invalid && form.get('seatingCapacity')?.touched">
            <app-field-error [control]="form.get('seatingCapacity')" label="Seats"></app-field-error>
          </div>
          <div class="col-md-3">
            <label class="form-label" for="sectionName">Section</label>
            <input id="sectionName" class="form-control" formControlName="sectionName" maxlength="40"
                   [class.is-invalid]="form.get('sectionName')?.invalid && form.get('sectionName')?.touched">
            <app-field-error [control]="form.get('sectionName')" label="Section"></app-field-error>
          </div>
          <div class="col-md-3">
            <label class="form-label" for="tableStatus">Status</label>
            <select id="tableStatus" class="form-select" formControlName="tableStatus">
              <option value="AVAILABLE">Available</option>
              <option value="OCCUPIED">Occupied</option>
              <option value="INACTIVE">Inactive (out of service)</option>
            </select>
          </div>
        </div>
        <div class="mt-3 d-flex gap-2">
          <button class="btn btn-primary" [disabled]="saving">Save table</button>
          <button type="button" class="btn btn-outline-secondary" (click)="cancel()">Cancel</button>
        </div>
      </form>
    }

    @if (selected && !editing) {
      <div class="panel">
        <h2>Table {{ selected.tableNumber }}</h2>
        <dl class="details">
          <dt>Seats</dt><dd>{{ selected.seatingCapacity }}</dd>
          <dt>Section</dt><dd>{{ selected.sectionName }}</dd>
          <dt>Status</dt><dd><app-status-badge [status]="selected.tableStatus"></app-status-badge></dd>
        </dl>
      </div>
    }

    <div class="panel">
      <app-data-table [columns]="columns" [rows]="rows" [loading]="loading"
        (view)="view($event)" (edit)="edit($event)" (remove)="askDelete($event)"></app-data-table>
    </div>

    <app-confirm-dialog [open]="!!toDelete" title="Delete this table?"
      message="Tables with reservations cannot be deleted. Set them to inactive instead."
      (confirmed)="confirmDelete()" (cancelled)="toDelete = null"></app-confirm-dialog>
  `
})
export class DiningTablesComponent extends MasterPage<DiningTable> {
  noun = 'Table';
  service = inject(DiningTableService);
  form = this.fb.group({
    tableNumber: ['', [Validators.required, Validators.maxLength(10)]],
    seatingCapacity: [null as number | null, [Validators.required, Validators.min(1), Validators.max(20)]],
    sectionName: ['', [Validators.required, Validators.maxLength(40)]],
    tableStatus: ['AVAILABLE', [Validators.required]]
  });
  columns: Column<DiningTable>[] = [
    { header: 'Table', value: r => r.tableNumber },
    { header: 'Seats', value: r => r.seatingCapacity },
    { header: 'Section', value: r => r.sectionName },
    { header: 'Status', value: r => r.tableStatus, badge: true }
  ];
  protected idOf(r: DiningTable) { return r.tableId!; }
  protected override blank() { return { tableNumber: '', seatingCapacity: null, sectionName: '', tableStatus: 'AVAILABLE' }; }
  protected override toPayload(v: any): DiningTable { return { ...v, seatingCapacity: Number(v.seatingCapacity) }; }
}
