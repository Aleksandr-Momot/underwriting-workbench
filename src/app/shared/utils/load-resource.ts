import { Signal, computed, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Observable, catchError, map, of, scan, startWith, switchMap } from 'rxjs';

export type LoadStatus = 'loading' | 'success' | 'error';

export interface LoadState<T> {
  status: LoadStatus;
  data: T | null;
}

export interface Resource<T> {
  state: Signal<LoadState<T>>;
  data: Signal<T | null>;
  loading: Signal<boolean>;
  error: Signal<boolean>;
  reload: () => void;
}

/**
 * Reactive resource: re-fetches whenever `params()` changes or `reload()` is called.
 * `switchMap` guarantees that only the latest request wins, and the previous data is kept
 * while a new request is in flight so lists do not flicker. Must run in an injection context.
 */
export function loadResource<P, T>(params: () => P, fetch: (params: P) => Observable<T>): Resource<T> {
  const retry = signal(0);
  const trigger = computed(() => ({ params: params(), retry: retry() }));
  const initial: LoadState<T> = { status: 'loading', data: null };

  const state = toSignal(
    toObservable(trigger).pipe(
      switchMap(({ params: p }) =>
        fetch(p).pipe(
          map((data): LoadState<T> => ({ status: 'success', data })),
          startWith<LoadState<T>>({ status: 'loading', data: null }),
          catchError(() => of<LoadState<T>>({ status: 'error', data: null })),
        ),
      ),
      scan((prev, next): LoadState<T> => (next.status === 'loading' ? { status: 'loading', data: prev.data } : next), initial),
    ),
    { initialValue: initial },
  );

  return {
    state,
    data: computed(() => state().data),
    loading: computed(() => state().status === 'loading'),
    error: computed(() => state().status === 'error'),
    reload: () => retry.update((n) => n + 1),
  };
}
