import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Account, AccountStatus, Page, Segment, Triage } from '../../shared/models/models';

export type SortOrder = 'asc' | 'desc';

export interface AccountQuery {
  q: string;
  status: AccountStatus | '';
  segment: Segment | '';
  triage: Triage | '';
  sort: string;
  order: SortOrder;
  page: number;
  pageSize: number;
}

@Injectable({ providedIn: 'root' })
export class AccountsApi {
  private readonly api = inject(ApiService);

  list(query: AccountQuery): Observable<Page<Account>> {
    return this.api.getPage<Account>('accounts', {
      q: query.q,
      status: query.status,
      segment: query.segment,
      triage: query.triage,
      _sort: query.sort,
      _order: query.order,
      _page: query.page,
      _limit: query.pageSize,
    });
  }

  get(id: number): Observable<Account> {
    return this.api.getCached<Account>(`accounts/${id}`);
  }
}
