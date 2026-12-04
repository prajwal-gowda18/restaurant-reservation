import { Component, inject } from '@angular/core';
import { AbstractControl, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CustomerService, DiningTableService, ReservationService } from '../core/api.service';
import { MasterPage } from '../core/master-page';
import { Customer, DiningTable, Reservation } from '../core/models';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';
import { Column, DataTableComponent } from '../shared/data-table.component';
import { FieldErrorComponent } from '../shared/field-error.component';
import { StatusBadgeComponent } from '../shared/status-badge.component';

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const hm = (t?: string) => (t ?? '').slice(0, 5);

function timeOrder(g: AbstractControl): ValidationErrors | null {
  const s = g.get('startTime')?.value, e = g.get('endTime')?.value;
  return s && e && e <= s ? { timeOrder: true } : null;
}

@Component({
  selector: 'app-reservations',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, DataTableComponent, FieldErrorComponent, ConfirmDialogComponent, StatusBadgeComponent],
  template: `
    <header class="page-head">
      <div><h1>Reservations</h1><p>Book, seat and release tables for the day.</p></div>
      <button class="btn btn-primary" (click)="add()">New reservation</button>
    </header>

    <div class="d-flex flex-wrap align-items-end gap-2 mb-3">
      <div>
        <label class="form-label mb-1" for="day">Day</label>
        <input id="day" class="form-control" type="date" [value]="date" (change)="setDate($any($event.target).value)">
      </div>
      <button class="btn btn-outline-secondary" (click)="shift(-1)">Previous day</button>
      <button class="btn btn-outline-secondary" (click)="setDate(today)">Today</button>
      <button class="btn btn-outline-secondary" (click)="shift(1)">Next day</button>
      <button class="btn btn-outline-secondary" (click)="setDate('')">All dates</button>
    </div>

    @if (editing) {
      <form class="panel" [formGroup]="form" (ngSubmit)="save()" novalidate>
        <h2>{{ editId == null ? 'New reservation' : 'Edit reservation' }}</h2>
        <div class="row g-3">
          <div class="col-md-6">
            <label class="form-label" for="customerId">Guest</label>
            <select id="customerId" class="form-select" formControlName="customerId"
                    [class.is-invalid]="form.get('customerId')?.invalid && form.get('customerId')?.touched">
              <option [ngValue]="null" disabled>Choose a customer</option>
              @for (c of customers; track c.customerId) { <option [value]="c.customerId">{{ c.customerName }} ({{ c.phone }})</option> }
            </select>
            <app-field-error [control]="form.get('customerId')" label="Guest"></app-field-error>
            <div class="form-text">New guest? <a routerLink="/customers">Register them first</a>.</div>
          </div>
          <div class="col-md-2">
            <label class="form-label" for="guestCount">Guests</label>
            <input id="guestCount" class="form-control" type="number" formControlName="guestCount"
                   [class.is-invalid]="form.get('guestCount')?.invalid && form.get('guestCount')?.touched">
            <app-field-error [control]="form.get('guestCount')" label="Guests"></app-field-error>
          </div>
          <div class="col-md-4">
            <label class="form-label" for="reservationDate">Date</label>
            <input id="reservationDate" class="form-control" type="date" formControlName="reservationDate"
                   [class.is-invalid]="form.get('reservationDate')?.invalid && form.get('reservationDate')?.touched">
            <app-field-error [control]="form.get('reservationDate')" label="Date"></app-field-error>
          </div>
          <div class="col-md-3">
            <label class="form-label" for="startTime">Start time</label>
            <input id="startTime" class="form-control" type="time" formControlName="startTime"
                   [class.is-invalid]="form.get('startTime')?.invalid && form.get('startTime')?.touched">
            <app-field-error [control]="form.get('startTime')" label="Start time"></app-field-error>
          </div>
          <div class="col-md-3">
            <label class="form-label" for="endTime">End time</label>
            <input id="endTime" class="form-control" type="time" formControlName="endTime"
                   [class.is-invalid]="(form.get('endTime')?.invalid || form.errors?.['timeOrder']) && form.get('endTime')?.touched">
            <app-field-error [control]="form.get('endTime')" label="End time"></app-field-error>
            @if (form.errors?.['timeOrder'] && form.get('endTime')?.touched) { <div class="invalid-feedback d-block">End time must be after start time.</div> }
          </div>
          <div class="col-md-6">
            <label class="form-label" for="tableId">Table</label>
            <div class="input-group">
              <select id="tableId" class="form-select" formControlName="tableId"
                      [class.is-invalid]="form.get('tableId')?.invalid && form.get('tableId')?.touched">
                <option [ngValue]="null" disabled>{{ available ? 'Choose a free table' : 'Choose a table' }}</option>
                @for (t of tableOptions; track t.tableId) {
                  <option [value]="t.tableId">Table {{ t.tableNumber }}: seats {{ t.seatingCapacity }}, {{ t.sectionName }}</option>
                }
              </select>
              <button type="button" class="btn btn-outline-primary" (click)="findTables()">Find free tables</button>
            </div>
            <app-field-error [control]="form.get('tableId')" label="Table"></app-field-error>
            @if (available) { <div class="form-text">Showing {{ available.length }} table(s) free for this slot and party size.</div> }
          </div>
          <div class="col-md-6">
            <label class="form-label" for="specialRequest">Special request</label>
            <input id="specialRequest" class="form-control" formControlName="specialRequest" maxlength="255">
            <app-field-error [control]="form.get('specialRequest')" label="Special request"></app-field-error>
          </div>
        </div>
        <div class="mt-3 d-flex gap-2">
          <button class="btn btn-primary" [disabled]="saving">Save reservation</button>
          <button type="button" class="btn btn-outline-secondary" (click)="cancel()">Close</button>
        </div>
      </form>
    }

    @if (selected && !editing) {
      <div class="panel">
        <h2>{{ selected.reservationCode }}</h2>
        <dl class="details">
          <dt>Guest</dt><dd>{{ selected.customer.customerName }}, {{ selected.customer.phone }}</dd>
          <dt>Table</dt><dd>{{ selected.diningTable.tableNumber }} (seats {{ selected.diningTable.seatingCapacity }}, {{ selected.diningTable.sectionName }})</dd>
          <dt>When</dt><dd>{{ selected.reservationDate }}, {{ hm(selected.startTime) }} to {{ hm(selected.endTime) }}</dd>
          <dt>Guests</dt><dd>{{ selected.guestCount }}</dd>
          <dt>Status</dt><dd><app-status-badge [status]="selected.status"></app-status-badge></dd>
          <dt>Special request</dt><dd>{{ selected.specialRequest || 'None' }}</dd>
        </dl>
      </div>
    }

    <div class="panel">
      <app-data-table [columns]="columns" [rows]="rows" [loading]="loading" [canEdit]="false" [rowActions]="acts"
        emptyText="No reservations for this day. Use New reservation to book a table."
        (view)="view($event)" (remove)="askDelete($event)"></app-data-table>
    </div>

    <ng-template #acts let-r>
      @if (r.status === 'BOOKED') { <button class="btn btn-sm btn-primary me-1" (click)="checkIn(r)">Check in</button> }
      @if (r.status === 'CHECKED_IN') { <button class="btn btn-sm btn-primary me-1" (click)="complete(r)">Complete</button> }
      @if (r.status === 'BOOKED' || r.status === 'CHECKED_IN') { <button class="btn btn-sm btn-outline-primary me-1" (click)="edit(r)">Edit</button> }
      @if (r.status === 'BOOKED') { <button class="btn btn-sm btn-outline-warning me-1" (click)="askCancel(r)">Cancel</button> }
    </ng-template>

    <app-confirm-dialog [open]="!!toDelete" title="Delete this reservation?"
      message="The record is removed permanently. To keep a record, cancel it instead."
      (confirmed)="confirmDelete()" (cancelled)="toDelete = null"></app-confirm-dialog>
    <app-confirm-dialog [open]="!!pending" title="Cancel this reservation?" [message]="pending?.message ?? ''"
      confirmLabel="Cancel reservation" (confirmed)="runPending()" (cancelled)="pending = null"></app-confirm-dialog>
  `
})
export class ReservationsComponent extends MasterPage<Reservation> {
  noun = 'Reservation';
  service = inject(ReservationService);
  private customerService = inject(CustomerService);
  private tableService = inject(DiningTableService);

  today = iso(new Date());
  date = this.today;
  customers: Customer[] = [];
  tables: DiningTable[] = [];
  available: DiningTable[] | null = null;
  pending: { message: string; run: () => void } | null = null;
  hm = hm;

  form = this.fb.group({
    customerId: [null as number | null, [Validators.required]],
    tableId: [null as number | null, [Validators.required]],
    reservationDate: ['', [Validators.required]],
    startTime: ['', [Validators.required]],
    endTime: ['', [Validators.required]],
    guestCount: [2, [Validators.required, Validators.min(1), Validators.max(50)]],
    specialRequest: ['', [Validators.maxLength(255)]]
  }, { validators: [timeOrder] });

  columns: Column<Reservation>[] = [
    { header: 'Code', value: r => r.reservationCode },
    { header: 'Guest', value: r => r.customer?.customerName },
    { header: 'Table', value: r => r.diningTable?.tableNumber },
    { header: 'Date', value: r => r.reservationDate },
    { header: 'Time', value: r => `${hm(r.startTime)} to ${hm(r.endTime)}` },
    { header: 'Guests', value: r => r.guestCount },
    { header: 'Status', value: r => r.status, badge: true }
  ];

  get tableOptions() { return this.available ?? this.tables; }

  protected idOf(r: Reservation) { return r.reservationId!; }
  protected override listParams() { return this.date ? { date: this.date } : undefined; }
  protected override loadExtras() {
    this.customerService.getAll().subscribe(c => (this.customers = c));
    this.tableService.getAll().subscribe(t => (this.tables = t.filter(x => x.tableStatus !== 'INACTIVE')));
  }

  override ngOnInit() {
    super.ngOnInit();
    ['reservationDate', 'startTime', 'endTime', 'guestCount'].forEach(k =>
      this.form.get(k)!.valueChanges.subscribe(() => (this.available = null)));
  }

  protected override blank() {
    return { customerId: null, tableId: null, reservationDate: this.date || this.today, startTime: '19:00', endTime: '20:30', guestCount: 2, specialRequest: '' };
  }
  protected override toForm(r: Reservation) {
    return {
      customerId: r.customer.customerId, tableId: r.diningTable.tableId, reservationDate: r.reservationDate,
      startTime: hm(r.startTime), endTime: hm(r.endTime), guestCount: r.guestCount, specialRequest: r.specialRequest ?? ''
    };
  }
  protected override toPayload(v: any): Reservation {
    return {
      customer: { customerId: Number(v.customerId) }, diningTable: { tableId: Number(v.tableId) },
      reservationDate: v.reservationDate, startTime: v.startTime, endTime: v.endTime,
      guestCount: Number(v.guestCount), specialRequest: v.specialRequest || undefined
    };
  }

  setDate(d: string) { this.date = d; this.selected = null; this.load(); }
  shift(days: number) {
    const d = new Date((this.date || this.today) + 'T00:00:00');
    d.setDate(d.getDate() + days);
    this.setDate(iso(d));
  }

  findTables() {
    const v = this.form.getRawValue();
    if (!v.reservationDate || !v.startTime || !v.endTime || this.form.errors?.['timeOrder']) {
      this.form.markAllAsTouched();
      this.notify.error('Enter a date and a valid start and end time first.');
      return;
    }
    this.service.availability(v.reservationDate, v.startTime, v.endTime, Number(v.guestCount) || 1, this.editId ?? undefined)
      .subscribe(free => {
        this.available = free;
        if (!free.length) this.notify.error('No table is free for that slot and party size. Try another time.');
        else if (!free.some(t => t.tableId === Number(v.tableId))) this.form.patchValue({ tableId: null });
      });
  }

  checkIn(r: Reservation) {
    this.service.checkIn(r.reservationId!).subscribe(() => { this.notify.success('Guest checked in.'); this.load(); this.loadExtras(); });
  }
  complete(r: Reservation) {
    this.service.complete(r.reservationId!).subscribe(() => { this.notify.success('Reservation completed. Table is available again.'); this.load(); this.loadExtras(); });
  }
  askCancel(r: Reservation) {
    this.pending = {
      message: `Cancel ${r.reservationCode} for ${r.customer.customerName}? Table ${r.diningTable.tableNumber} becomes free for that time.`,
      run: () => this.service.cancel(r.reservationId!).subscribe(() => { this.notify.success('Reservation cancelled.'); this.load(); })
    };
  }
  runPending() { const p = this.pending; this.pending = null; p?.run(); }
}
