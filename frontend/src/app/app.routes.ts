import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'dashboard', title: 'Dashboard', loadComponent: () => import('./pages/dashboard.component').then(m => m.DashboardComponent) },
  { path: 'reservations', title: 'Reservations', loadComponent: () => import('./pages/reservations.component').then(m => m.ReservationsComponent) },
  { path: 'customers', title: 'Customers', loadComponent: () => import('./pages/customers.component').then(m => m.CustomersComponent) },
  { path: 'tables', title: 'Dining tables', loadComponent: () => import('./pages/dining-tables.component').then(m => m.DiningTablesComponent) },
  { path: 'menu-categories', title: 'Menu categories', loadComponent: () => import('./pages/menu-categories.component').then(m => m.MenuCategoriesComponent) },
  { path: 'menu-items', title: 'Menu items', loadComponent: () => import('./pages/menu-items.component').then(m => m.MenuItemsComponent) },
  { path: '**', redirectTo: 'dashboard' }
];
