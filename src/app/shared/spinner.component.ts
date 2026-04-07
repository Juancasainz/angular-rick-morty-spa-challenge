import { Component } from '@angular/core';

@Component({
  selector: 'app-spinner',
  standalone: true,
  template: `<div class="spinner" aria-label="loading"></div>`,
  styles: [
    `
      .spinner {
        width: 36px;
        height: 36px;
        border-radius: 999px;
        border: 4px solid #d1d5db;
        border-top-color: var(--primary);
        animation: spin 0.8s linear infinite;
        margin: 16px auto;
      }
      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }
    `,
  ],
})
export class SpinnerComponent {}
