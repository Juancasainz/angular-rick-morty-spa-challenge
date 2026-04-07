import { CommonModule, Location } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, combineLatest, map, of, shareReplay, startWith, switchMap } from 'rxjs';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RickMortyApiService } from '../../core/rick-morty-api.service';
import type { Character, Episode, Location as LocationItem, Resource, ResourceType } from '../../core/models';
import { isResourceType } from '../../core/models';
import { SpinnerComponent } from '../../shared/spinner.component';
import { ImageComponent } from '../../shared/image.component';
import { FieldComponent } from '../../shared/field.component';
import { ItemCardComponent } from '../../shared/item-card.component';



type ItemVm = {
  item: Resource | null;
  isLoading: boolean;
  error: string | null;
};

type RelatedVm = {
  relatedResource: ResourceType;
  items: Resource[];
  total: number;
  loaded: number;
  isLoading: boolean;
};

function idsFromUrls(urls: unknown): string[] {
  if (!Array.isArray(urls)) return [];
  return urls
    .map((u) => (typeof u === 'string' ? u.split('/').pop() : null))
    .filter((v): v is string => !!v);
}

@Component({
  selector: 'app-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, SpinnerComponent, ImageComponent, FieldComponent, ItemCardComponent],
  templateUrl: './detail.component.html',
  styles: [
    `
      .top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;
      }

      .btn {
        border: 1px solid var(--border);
        background: white;
        border-radius: 10px;
        padding: 8px 10px;
        cursor: pointer;
      }

      .layout {
        display: grid;
        gap: 12px;
      }

      @media (min-width: 900px) {
        .layout {
          grid-template-columns: 1.1fr 1fr;
        }
      }

      .hero {
        overflow: hidden;
      }

      .hero-image {
        aspect-ratio: 4 / 3;
        background: #f3f4f6;
      }

      .hero-body {
        padding: 12px;
      }

      .fields {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
        gap: 10px;
      }

      .carousel {
        margin-top: 18px;
      }

      .track {
        display: flex;
        gap: 12px;
        overflow-x: auto;
        padding-bottom: 8px;
      }

      .track > * {
        min-width: 240px;
      }

      .error {
        padding: 12px;
        border-radius: 12px;
        border: 1px solid #fca5a5;
        background: #fef2f2;
      }
    `,
  ],
})
export class DetailComponent {
  private readonly api = inject(RickMortyApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly location = inject(Location);

  private readonly limit = signal(8);

  readonly resource = toSignal(
    this.route.paramMap.pipe(map((pm) => (isResourceType(pm.get('resource')) ? (pm.get('resource') as ResourceType) : 'characters'))),
    { initialValue: 'characters' as ResourceType }
  );

  readonly id = toSignal(this.route.paramMap.pipe(map((pm) => pm.get('id') || '')), { initialValue: '' });

  readonly returnQuery = toSignal(this.route.queryParamMap.pipe(map((pm) => pm.get('return') || '')), { initialValue: '' });

  private readonly itemVm$ = combineLatest([this.route.paramMap]).pipe(
    switchMap(([pm]) => {
      const resource = isResourceType(pm.get('resource')) ? (pm.get('resource') as ResourceType) : 'characters';
      const id = pm.get('id') || '';
      return this.api.fetchById(resource, id).pipe(
        map((item) => ({ item, isLoading: false, error: null } as ItemVm)),
        startWith({ item: null, isLoading: true, error: null } as ItemVm),
        catchError((err: unknown) =>
          of({ item: null, isLoading: false, error: err instanceof Error ? err.message : 'Unknown error' } as ItemVm)
        )
      );
    }),
    shareReplay(1)
  );

  readonly itemVm = toSignal(this.itemVm$, {
    initialValue: { item: null, isLoading: true, error: null } as ItemVm,
  });

  readonly imageSrc = computed(() => {
    const item = this.itemVm().item;
    if (!item) return '';
    if (this.resource() === 'characters' && 'image' in item) return item.image;
    if (this.resource() === 'episodes') return 'https://placehold.co/640x480?text=Episode';
    return 'https://placehold.co/640x480?text=Location';
  });

  readonly relatedVm = toSignal(
    combineLatest([toObservable(this.resource), this.itemVm$, toObservable(this.limit)]).pipe(
      switchMap(([resource, itemVm, limit]) => {
        const item = itemVm.item;
        if (!item) {
          return of({ relatedResource: 'characters', items: [], total: 0, loaded: 0, isLoading: false } as RelatedVm);
        }

        const meta =
          resource === 'characters' && 'episode' in item
            ? { relatedResource: 'episodes' as ResourceType, ids: idsFromUrls(item.episode) }
            : resource === 'episodes' && 'characters' in item
              ? { relatedResource: 'characters' as ResourceType, ids: idsFromUrls(item.characters) }
              : { relatedResource: 'characters' as ResourceType, ids: 'residents' in item ? idsFromUrls(item.residents) : [] };

        const wanted = meta.ids.slice(0, limit);
        if (!wanted.length) {
          return of({ relatedResource: meta.relatedResource, items: [], total: meta.ids.length, loaded: 0, isLoading: false });
        }

        return this.api.fetchMany(meta.relatedResource, wanted).pipe(
          map(
            (items) =>
              ({
                relatedResource: meta.relatedResource,
                items,
                total: meta.ids.length,
                loaded: wanted.length,
                isLoading: false,
              }) as RelatedVm
          ),
          startWith({
            relatedResource: meta.relatedResource,
            items: [],
            total: meta.ids.length,
            loaded: wanted.length,
            isLoading: true,
          } as RelatedVm)
        );
      })
    ),
    {
      initialValue: { relatedResource: 'characters', items: [], total: 0, loaded: 0, isLoading: false } as RelatedVm,
    }
  );

  goBack() {
    const q = this.returnQuery();
    if (q) {
      this.router.navigateByUrl('/?' + q);
      return;
    }

    if (window.history.length > 1) {
      this.location.back();
      return;
    }

    this.router.navigateByUrl('/?resource=' + this.resource());
  }

  isCharacterItem(item: Resource): item is Character {
    return this.resource() === 'characters';
  }

  isEpisodeItem(item: Resource): item is Episode {
    return this.resource() === 'episodes';
  }

  isLocationItem(item: Resource): item is LocationItem {
    return this.resource() === 'locations';
  }

  onRelatedScroll(event: Event) {
    const el = event.target as HTMLDivElement;
    const nearEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 120;
    const r = this.relatedVm();
    if (nearEnd && !r.isLoading && r.loaded < r.total) {
      this.limit.update((v) => Math.min(r.total, v + 8));
    }
  }
}
