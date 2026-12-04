import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  styles: [`
    .brand { font-size: 1.3rem; color: #fff; margin: 0 0 .15rem; }
    .sub { color: #9db3aa; font-size: .8rem; margin-bottom: 1.5rem; }
    .group { color: #7f988d; font-size: .8rem; margin: 1.25rem .75rem .35rem; }
    a { display: block; color: #d6e3dc; text-decoration: none; padding: .5rem .75rem; border-radius: 4px; border-left: 3px solid transparent; }
    a:hover { background: rgba(255,255,255,.07); }
    a.active { background: rgba(255,255,255,.1); border-left-color: #c08a2e; color: #fff; }
    nav { display: flex; flex-direction: column; }
    @media (max-width: 860px) { nav { flex-direction: row; flex-wrap: wrap; } .group { display: none; } }
  `],
  template: `
    <p class="brand">Table &amp; Menu</p>
    <div class="sub">Front-of-house manager</div>
    <nav aria-label="Main">
      <a routerLink="/dashboard" routerLinkActive="active">Dashboard</a>
      <a routerLink="/reservations" routerLinkActive="active">Reservations</a>
      <a routerLink="/customers" routerLinkActive="active">Customers</a>
      <span class="group">Setup</span>
      <a routerLink="/tables" routerLinkActive="active">Dining tables</a>
      <a routerLink="/menu-categories" routerLinkActive="active">Menu categories</a>
      <a routerLink="/menu-items" routerLinkActive="active">Menu items</a>
    </nav>
  `
})
export class NavbarComponent {}
