import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-image',
  standalone: true,
  template: `
    <img
      [src]="src || placeholder"
      [alt]="alt"
      loading="lazy"
      decoding="async"
      (error)="onErr($event)"
      class="img"
    />
  `,
  styles: [
    `
      .img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
    `,
  ],
})
export class ImageComponent {
  @Input() src: string | null | undefined;
  @Input() alt = '';
  @Input() placeholder = 'https://placehold.co/640x480?text=No+Image';

  onErr(e: Event) {
    const img = e.target as HTMLImageElement;
    img.src = this.placeholder;
  }
}
