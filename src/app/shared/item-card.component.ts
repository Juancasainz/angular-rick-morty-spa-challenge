import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ImageComponent } from './image.component';
import type { Resource, ResourceType } from '../core/models';

@Component({
  selector: 'app-item-card',
  standalone: true,
  imports: [RouterLink, ImageComponent],
  template: `
    <a
      class="card panel"
      [routerLink]="['/', resource, item.id]"
      [queryParams]="{ return: returnQuery }"
      [attr.aria-label]="'Open details for ' + item.name"
    >
      <div class="thumb">
        <app-image [src]="imageSrc()" [alt]="item.name"></app-image>
      </div>
      <div class="body">
        <h3>{{ item.name }}</h3>
        <p>{{ subtitle() }}</p>
      </div>
    </a>
  `,
  styles: [
    `
      .card {
        overflow: hidden;
        text-decoration: none;
        display: block;
      }
      .thumb {
        aspect-ratio: 4 / 3;
        background: #f3f4f6;
      }
      .body {
        padding: 12px;
      }
      h3 {
        margin: 0;
        font-size: 16px;
      }
      p {
        margin: 6px 0 0;
        color: var(--muted);
        font-size: 13px;
      }
    `,
  ],
})
export class ItemCardComponent {
  @Input({ required: true }) item!: Resource;
  @Input({ required: true }) resource!: ResourceType;
  @Input() returnQuery = '';

  subtitle() {
    const item = this.item;
    if (this.resource === 'characters' && 'species' in item && 'status' in item) return `${item.status} • ${item.species}`;
    if (this.resource === 'episodes' && 'episode' in item && 'air_date' in item) return `${item.episode} • ${item.air_date}`;
    if (this.resource === 'locations' && 'type' in item && 'dimension' in item)
      return `${item.type || 'Unknown type'} • ${item.dimension || 'Unknown dimension'}`;
    return '';
  }

  imageSrc() {
    if (this.resource === 'characters' && 'image' in this.item) return this.item.image;
    if (this.resource === 'episodes') return 'https://placehold.co/640x480?text=Episode';
    return 'https://placehold.co/640x480?text=Location';
  }
}
