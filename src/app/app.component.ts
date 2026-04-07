import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink],
  template: `
    <header class="panel">
      <div class="container header-row">
        <a routerLink="/" class="brand">Rick & Morty Explorer</a>
      </div>
    </header>

    <main class="container">
      <router-outlet></router-outlet>
    </main>

    <footer class="container footer">Data from rickandmortyapi.com</footer>
  `,
  styles: [
    `
      .header-row {
        display: flex;
        align-items: center;
        min-height: 68px;
      }

      .brand {
        font-size: 20px;
        font-weight: 700;
        text-decoration: none;
      }

      .footer {
        color: var(--muted);
        font-size: 13px;
        padding-bottom: 28px;
      }
    `,
  ],
})
export class AppComponent {}
