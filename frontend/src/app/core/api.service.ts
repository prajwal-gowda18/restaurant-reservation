import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Customer, Dashboard, DiningTable, MenuCategory, MenuItem, Reservation } from './models';

export const API_URL = 'http://localhost:8080/api';

/** Typed GET / POST / PUT / DELETE calls shared by every resource. */
export class CrudService<T> {
  constructor(protected http: HttpClient, protected path: string) {}
  protected get url() { return `${API_URL}/${this.path}`; }

  getAll(params?: Record<string, string>): Observable<T[]> {
    return this.http.get<T[]>(this.url, { params: new HttpParams({ fromObject: params ?? {} }) });
  }
  getById(id: number): Observable<T> { return this.http.get<T>(`${this.url}/${id}`); }
  create(body: T): Observable<T> { return this.http.post<T>(this.url, body); }
  update(id: number, body: T): Observable<T> { return this.http.put<T>(`${this.url}/${id}`, body); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
}

@Injectable({ providedIn: 'root' })
export class MenuCategoryService extends CrudService<MenuCategory> {
  constructor(http: HttpClient) { super(http, 'menu-categories'); }
}

@Injectable({ providedIn: 'root' })
export class MenuItemService extends CrudService<MenuItem> {
  constructor(http: HttpClient) { super(http, 'menu-items'); }
}

@Injectable({ providedIn: 'root' })
export class DiningTableService extends CrudService<DiningTable> {
  constructor(http: HttpClient) { super(http, 'dining-tables'); }
}

@Injectable({ providedIn: 'root' })
export class CustomerService extends CrudService<Customer> {
  constructor(http: HttpClient) { super(http, 'customers'); }
}

@Injectable({ providedIn: 'root' })
export class ReservationService extends CrudService<Reservation> {
  constructor(http: HttpClient) { super(http, 'reservations'); }

  availability(date: string, startTime: string, endTime: string, guests: number, excludeReservationId?: number) {
    const q: Record<string, string> = { date, startTime, endTime, guests: String(guests) };
    if (excludeReservationId) q['excludeReservationId'] = String(excludeReservationId);
    return this.http.get<DiningTable[]>(`${this.url}/availability`, { params: new HttpParams({ fromObject: q }) });
  }
  cancel(id: number) { return this.http.patch<Reservation>(`${this.url}/${id}/cancel`, {}); }
  checkIn(id: number) { return this.http.patch<Reservation>(`${this.url}/${id}/check-in`, {}); }
  complete(id: number) { return this.http.patch<Reservation>(`${this.url}/${id}/complete`, {}); }
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  constructor(private http: HttpClient) {}
  get() { return this.http.get<Dashboard>(`${API_URL}/dashboard`); }
}
