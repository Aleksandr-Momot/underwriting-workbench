import { HttpClient, HttpHeaders, HttpParams, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, shareReplay } from 'rxjs';
import { API_URL } from '../config/api-url.token';
import { Page } from '../../shared/models/models';

export type QueryParams = Record<string, string | number | boolean | undefined | null>;

export function toHttpParams(params: QueryParams = {}): HttpParams {
  let httpParams = new HttpParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      httpParams = httpParams.set(key, String(value));
    }
  }
  return httpParams;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_URL);
  private readonly cache = new Map<string, Observable<unknown>>();

  get<T>(path: string, params?: QueryParams, silent = false): Observable<T> {
    return this.http.get<T>(`${this.baseUrl}/${path}`, {
      params: toHttpParams(params),
      headers: silent ? new HttpHeaders({ 'X-Silent': '1' }) : undefined,
    });
  }

  // json-server reports the unpaginated count in the X-Total-Count header.
  getPage<T>(path: string, params?: QueryParams): Observable<Page<T>> {
    return this.http
      .get<T[]>(`${this.baseUrl}/${path}`, { params: toHttpParams(params), observe: 'response' })
      .pipe(map((res: HttpResponse<T[]>) => ({
        items: res.body ?? [],
        total: Number(res.headers.get('X-Total-Count') ?? res.body?.length ?? 0),
      })));
  }

  // Replays the last response to every subscriber; used for rarely changing reference data.
  getCached<T>(path: string, params?: QueryParams): Observable<T> {
    const key = `${path}?${toHttpParams(params).toString()}`;
    let request = this.cache.get(key) as Observable<T> | undefined;
    if (!request) {
      request = this.get<T>(path, params).pipe(shareReplay({ bufferSize: 1, refCount: false }));
      this.cache.set(key, request);
    }
    return request;
  }

  invalidate(pathPrefix?: string): void {
    for (const key of [...this.cache.keys()]) {
      if (!pathPrefix || key.startsWith(pathPrefix)) this.cache.delete(key);
    }
  }

  post<T, B>(path: string, body: B, headers?: Record<string, string>): Observable<T> {
    return this.http.post<T>(`${this.baseUrl}/${path}`, body, { headers });
  }

  patch<T, B>(path: string, body: B, headers?: Record<string, string>): Observable<T> {
    return this.http.patch<T>(`${this.baseUrl}/${path}`, body, { headers });
  }

  delete<T>(path: string): Observable<T> {
    return this.http.delete<T>(`${this.baseUrl}/${path}`);
  }
}
