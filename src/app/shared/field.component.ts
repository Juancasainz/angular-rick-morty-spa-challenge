import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-field',
  standalone: true,
  template: `
    <div class="field panel">
      <div class="label">{{ label }}</div>
      <div class="value">{{ value || '—' }}</div>
    </div>
  `,
  styles: [
    `
      .field {
        padding: 12px;
      }
      .label {
        text-transform: uppercase;
        letter-spacing: 0.05em;
        font-size: 11px;
        color: var(--muted);
      }
      .value {
        margin-top: 6px;
        font-size: 14px;
      }
    `,
  ],
})
export class FieldComponent {
  @Input({ required: true }) label!: string;
  @Input() value: string | null | undefined;
}
