import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/navbar.component';
import { ToastsComponent } from './shared/toasts.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, ToastsComponent],
  template: `
    <div class="shell">
      <app-navbar class="shell-nav"></app-navbar>
      <main class="shell-main"><router-outlet></router-outlet></main>
    </div>
    <app-toasts></app-toasts>
  `
})
export class AppComponent {}
