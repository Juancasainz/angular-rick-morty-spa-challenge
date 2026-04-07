import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap, Router, convertToParamMap } from '@angular/router';
import { catchError, debounceTime, map, of, startWith, Subject, switchMap } from 'rxjs';
import { RickMortyApiService } from '../../core/rick-morty-api.service';
import type { ApiInfo, Resource, ResourceType, SortDir } from '../../core/models';
import { ItemCardComponent } from '../../shared/item-card.component';
import { SpinnerComponent } from '../../shared/spinner.component';

type QueryState = {
  resource: ResourceType;
  page: number;
  dir: SortDir;
  name: string;
  status: string;
  gender: string;
  episode: string;
  type: string;
  dimension: string;
  raw: string;
};

type ListVm = {
  items: Resource[];
  info: ApiInfo | null;
  isLoading: boolean;
  error: string | null;
};

type TextFilterKey = 'name' | 'episode' | 'type' | 'dimension';

function parseQuery(params: ParamMap): QueryState {
  const resource = readResource(params.get('resource'));

  return {
    resource,
    page: Number(params.get('page') || 1) || 1,
    dir: params.get('dir') === 'desc' ? 'desc' : 'asc',
    name: params.get('name') || '',
    status: params.get('status') || '',
    gender: params.get('gender') || '',
    episode: params.get('episode') || '',
    type: params.get('type') || '',
    dimension: params.get('dimension') || '',
    raw: toQueryString(params),
  };
}

function readResource(value: string | null): ResourceType {
  if (value === 'characters' || value === 'episodes' || value === 'locations') {
    return value;
  }

  return 'characters';
}

function toQueryString(params: ParamMap): string {
  const query = new URLSearchParams();

  for (const key of params.keys) {
    const value = params.get(key);
    if (value !== null && value !== '') {
      query.set(key, value);
    }
  }

  return query.toString();
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, ItemCardComponent, SpinnerComponent],
  templateUrl: './home.component.html',
  styles: [
    `
      .control {
        padding: 16px;
        margin-bottom: 16px;
      }

      .row {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }

      .btn {
        border: 1px solid var(--border);
        background: white;
        border-radius: 10px;
        padding: 8px 10px;
        cursor: pointer;
      }

      .btn.active,
      .btn.primary {
        background: var(--primary);
        color: var(--primary-contrast);
        border-color: var(--primary);
      }

      .field-grid {
        margin-top: 12px;
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
        gap: 10px;
      }

      input,
      select {
        width: 100%;
        border: 1px solid var(--border);
        border-radius: 10px;
        padding: 9px 10px;
      }

      .list-grid {
        display: grid;
        gap: 12px;
        grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
      }

      .pagination {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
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
export class HomeComponent {
  private readonly api = inject(RickMortyApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  private readonly textChanges$ = new Subject<{ key: TextFilterKey; value: string }>();

  private readonly queryState$ = this.route.queryParamMap.pipe(map((params) => parseQuery(params)));

  readonly q = toSignal(this.queryState$, {
    initialValue: parseQuery(convertToParamMap({ resource: 'characters', page: '1' })),
  });

  readonly totalPages = computed(() => this.listVm().info?.pages || 1);

  readonly listVm = toSignal(
    this.queryState$.pipe(
      switchMap((query) =>
        this.api.fetchList(query.resource, this.buildParams(query), query.dir).pipe(
          map(
            (data) =>
              ({
                items: data.results as Resource[],
                info: data.info,
                isLoading: false,
                error: null,
              }) as ListVm
          ),
          startWith({
            items: [],
            info: null,
            isLoading: true,
            error: null,
          } as ListVm),
          catchError((error: unknown) =>
            of({
              items: [],
              info: null,
              isLoading: false,
              error: error instanceof Error ? error.message : 'Unknown error',
            } as ListVm)
          )
        )
      )
    ),
    {
      initialValue: {
        items: [],
        info: null,
        isLoading: true,
        error: null,
      } as ListVm,
    }
  );

  constructor() {
    this.textChanges$
      .pipe(debounceTime(300), takeUntilDestroyed())
      .subscribe(({ key, value }) => this.updateTextFilter(key, value));
  }

  setResource(resource: ResourceType) {
    this.updateQuery(
      {
        resource,
        status: undefined,
        gender: undefined,
        episode: undefined,
        type: undefined,
        dimension: undefined,
      },
      true
    );
  }

  clearFilters() {
    this.updateQuery(
      {
        name: undefined,
        status: undefined,
        gender: undefined,
        episode: undefined,
        type: undefined,
        dimension: undefined,
      },
      true
    );
  }

  setSort(direction: SortDir) {
    this.updateQuery({ dir: direction }, true);
  }

  setStatus(status: string) {
    this.updateQuery({ status: status || undefined }, true);
  }

  setGender(gender: string) {
    this.updateQuery({ gender: gender || undefined }, true);
  }

  onTextChange(key: TextFilterKey, event: Event) {
    this.textChanges$.next({
      key,
      value: (event.target as HTMLInputElement).value,
    });
  }

  prevPage() {
    const currentPage = this.q().page;
    if (currentPage <= 1) {
      return;
    }

    this.updateQuery({ page: String(currentPage - 1) });
  }

  nextPage() {
    const currentPage = this.q().page;
    const totalPages = this.totalPages();

    if (currentPage >= totalPages) {
      return;
    }

    this.updateQuery({ page: String(currentPage + 1) });
  }

  trackById(_index: number, item: Resource) {
    return item.id;
  }

  onStatusChange(event: Event) {
    this.setStatus((event.target as HTMLSelectElement).value);
  }

  onGenderChange(event: Event) {
    this.setGender((event.target as HTMLSelectElement).value);
  }

  onSortChange(event: Event) {
    this.setSort((event.target as HTMLSelectElement).value === 'desc' ? 'desc' : 'asc');
  }

  private buildParams(query: QueryState): Record<string, string | number | undefined> {
    const baseParams: Record<string, string | number | undefined> = {
      page: query.page,
      name: query.name || undefined,
    };

    switch (query.resource) {
      case 'characters':
        return {
          ...baseParams,
          status: query.status || undefined,
          gender: query.gender || undefined,
        };
      case 'episodes':
        return {
          ...baseParams,
          episode: query.episode || undefined,
        };
      case 'locations':
        return {
          ...baseParams,
          type: query.type || undefined,
          dimension: query.dimension || undefined,
        };
    }
  }

  private updateQuery(patch: Record<string, string | undefined>, resetPage = false) {
    const nextQuery = new URLSearchParams(this.q().raw);

    for (const [key, value] of Object.entries(patch)) {
      if (!value) {
        nextQuery.delete(key);
        continue;
      }

      nextQuery.set(key, value);
    }

    if (resetPage) {
      nextQuery.set('page', '1');
    }

    if (!nextQuery.get('resource')) {
      nextQuery.set('resource', this.q().resource);
    }

    const queryParams: Record<string, string> = {};
    nextQuery.forEach((value, key) => {
      queryParams[key] = value;
    });

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
    });
  }

  private updateTextFilter(key: TextFilterKey, value: string) {
    const nextValue = value || undefined;

    switch (key) {
      case 'name':
        this.updateQuery({ name: nextValue }, true);
        break;
      case 'episode':
        this.updateQuery({ episode: nextValue }, true);
        break;
      case 'type':
        this.updateQuery({ type: nextValue }, true);
        break;
      case 'dimension':
        this.updateQuery({ dimension: nextValue }, true);
        break;
    }
  }
}
