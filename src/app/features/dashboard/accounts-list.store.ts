import { Injectable, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';
import { AccountQuery, AccountsApi } from '../../core/services/accounts.api';
import { loadResource } from '../../shared/utils/load-resource';
import { DEFAULT_QUERY, parseAccountQuery, toAccountQueryParams } from './account-query';

/**
 * Feature-scoped state for the "My Accounts" table.
 * The URL query string is the single source of truth: filters, sort and pagination are
 * written to it, and the query signal is derived from it, so reloads and deep links restore state.
 */
@Injectable()
export class AccountsListStore {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly accountsApi = inject(AccountsApi);

  readonly query = toSignal(this.route.queryParamMap.pipe(map(parseAccountQuery)), {
    initialValue: parseAccountQuery(this.route.snapshot.queryParamMap),
  });

  private readonly resource = loadResource(this.query, (q) => this.accountsApi.list(q));

  readonly accounts = computed(() => this.resource.data()?.items ?? []);
  readonly total = computed(() => this.resource.data()?.total ?? 0);
  readonly loading = this.resource.loading;
  readonly error = this.resource.error;
  readonly initialLoading = computed(() => this.loading() && this.resource.data() === null);

  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.total() / this.query().pageSize)));
  readonly hasFilters = computed(() => {
    const q = this.query();
    return !!(q.q || q.status || q.segment || q.triage);
  });

  /** Filter changes reset to page 1; sort/page changes keep the rest of the query. */
  setFilters(patch: Partial<Pick<AccountQuery, 'q' | 'status' | 'segment' | 'triage'>>): void {
    this.navigate({ ...this.query(), ...patch, page: 1 });
  }

  setSort(field: string): void {
    const q = this.query();
    const order = q.sort === field && q.order === 'asc' ? 'desc' : 'asc';
    this.navigate({ ...q, sort: field, order, page: 1 });
  }

  setPage(pageIndex: number, pageSize: number): void {
    this.navigate({ ...this.query(), page: pageIndex + 1, pageSize });
  }

  clearFilters(): void {
    this.navigate({ ...DEFAULT_QUERY, sort: this.query().sort, order: this.query().order, pageSize: this.query().pageSize });
  }

  reload(): void {
    this.resource.reload();
  }

  private navigate(query: AccountQuery): void {
    void this.router.navigate([], { relativeTo: this.route, queryParams: toAccountQueryParams(query) });
  }
}
