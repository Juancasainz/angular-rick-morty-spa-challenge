import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable, of } from 'rxjs';
import type { ApiListResponse, ResourceMap, ResourceType, SortDir } from './models';

const API_BASE = 'https://rickandmortyapi.com/api';

const ENDPOINT_BY_RESOURCE: Record<ResourceType, string> = {
  characters: 'character',
  episodes: 'episode',
  locations: 'location',
};

function compareStrings(a: string, b: string) {
  return a.localeCompare(b, undefined, { sensitivity: 'base' });
}

@Injectable({ providedIn: 'root' })
export class RickMortyApiService {
  constructor(private readonly http: HttpClient) {}

  fetchList<R extends ResourceType>(
    resource: R,
    query: Record<string, string | number | undefined>,
    dir: SortDir
  ): Observable<ApiListResponse<ResourceMap[R]>> {
    let params = new HttpParams();
    for (const [k, v] of Object.entries(query)) {
      if (v === undefined || v === null || String(v).trim() === '') continue;
      params = params.set(k, String(v));
    }

    return this.http
      .get<ApiListResponse<ResourceMap[R]>>(`${API_BASE}/${ENDPOINT_BY_RESOURCE[resource]}`, { params })
      .pipe(
        map((res) => ({
          ...res,
          results: [...res.results].sort((x, y) => {
            const c = compareStrings(x.name, y.name);
            return dir === 'asc' ? c : -c;
          }),
        }))
      );
  }

  fetchById<R extends ResourceType>(resource: R, id: string): Observable<ResourceMap[R]> {
    return this.http.get<ResourceMap[R]>(`${API_BASE}/${ENDPOINT_BY_RESOURCE[resource]}/${id}`);
  }

  fetchMany<R extends ResourceType>(resource: R, ids: string[]): Observable<ResourceMap[R][]> {
    if (!ids.length) return of([]);

    return this.http
      .get<ResourceMap[R] | ResourceMap[R][]>(`${API_BASE}/${ENDPOINT_BY_RESOURCE[resource]}/${ids.join(',')}`)
      .pipe(map((data) => (Array.isArray(data) ? data : [data])));
  }
}
