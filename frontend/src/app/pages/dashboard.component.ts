import { DatePipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DashboardService } from '../core/api.service';
import { Dashboard } from '../core/models';
import { StatusBadgeComponent } from '../shared/status-badge.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [DatePipe, RouterLink, StatusBadgeComponent],
  template: `
    <header class="page-head">
      <div><h1>Today</h1><p>{{ now | date: 'fullDate' }}</p></div>
      <a class="btn btn-primary" routerLink="/reservations">Book a table</a>
    </header>

    @if (failed) {
      <div class="panel empty">The dashboard could not load. Check that the API is running, then <button class="btn btn-link p-0" (click)="load()">try again</button>.</div>
    } @else if (!d) {
      <div class="empty">Loading…</div>
    } @else {
      <div class="row g-3 mb-3">
        <div class="col-6 col-lg-3"><div class="stat lead"><div class="num">{{ d.todayTotal }}</div><div class="lbl">Reservations today</div></div></div>
        <div class="col-6 col-lg-3"><div class="stat"><div class="num">{{ d.todayBooked }}</div><div class="lbl">Waiting to arrive</div></div></div>
        <div class="col-6 col-lg-3"><div class="stat"><div class="num">{{ d.todayCheckedIn }}</div><div class="lbl">Checked in</div></div></div>
        <div class="col-6 col-lg-3"><div class="stat"><div class="num">{{ d.todayCancelled }}</div><div class="lbl">Cancelled</div></div></div>
      </div>

      <div class="panel">
        <h2>Table occupancy</h2>
        <div class="progress" style="height: 14px" role="progressbar" [attr.aria-valuenow]="occupancyPct" aria-valuemin="0" aria-valuemax="100">
          <div class="progress-bar" [style.width.%]="occupancyPct" style="background: var(--brass)"></div>
        </div>
        <p class="mb-0 mt-2 text-muted">{{ d.occupiedTables }} of {{ d.activeTables }} active tables are occupied right now.</p>
      </div>

      <div class="row g-3 mb-3">
        <div class="col-md-4"><div class="stat"><div class="num">{{ d.totalTables }}</div><div class="lbl">Tables on the floor plan</div></div></div>
        <div class="col-md-4"><div class="stat"><div class="num">{{ d.customers }}</div><div class="lbl">Registered customers</div></div></div>
        <div class="col-md-4"><div class="stat"><div class="num">{{ d.availableMenuItems }} / {{ d.menuItems }}</div><div class="lbl">Menu items available</div></div></div>
      </div>

      <div class="panel">
        <h2>Today's reservations</h2>
        @if (d.todayReservations.length === 0) {
          <div class="empty">No reservations yet today. <a routerLink="/reservations">Book the first table</a>.</div>
        } @else {
          <div class="table-responsive">
            <table class="table align-middle mb-0">
              <thead><tr><th>Time</th><th>Guest</th><th>Table</th><th>Guests</th><th>Status</th></tr></thead>
              <tbody>
                @for (r of d.todayReservations; track r.reservationId) {
                  <tr>
                    <td>{{ r.startTime.slice(0, 5) }} to {{ r.endTime.slice(0, 5) }}</td>
                    <td>{{ r.customer.customerName }}</td>
                    <td>{{ r.diningTable.tableNumber }}</td>
                    <td>{{ r.guestCount }}</td>
                    <td><app-status-badge [status]="r.status"></app-status-badge></td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
    }
  `
})
export class DashboardComponent implements OnInit {
  private api = inject(DashboardService);
  now = new Date();
  d: Dashboard | null = null;
  failed = false;

  ngOnInit() { this.load(); }

  load() {
    this.failed = false;
    this.api.get().subscribe({ next: d => (this.d = d), error: () => (this.failed = true) });
  }

  get occupancyPct() {
    return this.d && this.d.activeTables ? Math.round((this.d.occupiedTables / this.d.activeTables) * 100) : 0;
  }
}
