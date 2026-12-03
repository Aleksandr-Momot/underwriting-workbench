import { ParamMap } from '@angular/router';
import { AccountQuery, SortOrder } from '../../core/services/accounts.api';
import { AccountStatus, Segment, Triage } from '../../shared/models/models';

export const ACCOUNT_SORT_FIELDS = ['name', 'status', 'segment', 'owner', 'triage', 'premium'] as const;
export const PAGE_SIZES = [5, 10, 25] as const;
export const STATUSES: AccountStatus[] = ['Active', 'At Risk', 'Pending', 'Lapsed'];
export const SEGMENTS: Segment[] = ['Enterprise', 'Mid-Market', 'Small Business'];
export const TRIAGES: Triage[] = ['High', 'Medium', 'Low'];

export const DEFAULT_QUERY: AccountQuery = {
  q: '',
  status: '',
  segment: '',
  triage: '',
  sort: 'name',
  order: 'asc',
  page: 1,
  pageSize: 10,
};

function oneOf<T extends string>(value: string | null, allowed: readonly T[]): T | '' {
  return allowed.find((a) => a === value) ?? '';
}

/** Parses untrusted URL params into a valid query; anything invalid falls back to defaults. */
export function parseAccountQuery(params: ParamMap): AccountQuery {
  const page = Number(params.get('page'));
  const pageSize = Number(params.get('pageSize'));
  const sort = ACCOUNT_SORT_FIELDS.find((f) => f === params.get('sort')) ?? DEFAULT_QUERY.sort;
  const order: SortOrder = params.get('order') === 'desc' ? 'desc' : 'asc';

  return {
    q: (params.get('q') ?? '').trim(),
    status: oneOf(params.get('status'), STATUSES),
    segment: oneOf(params.get('segment'), SEGMENTS),
    triage: oneOf(params.get('triage'), TRIAGES),
    sort,
    order,
    page: Number.isInteger(page) && page >= 1 ? page : DEFAULT_QUERY.page,
    pageSize: PAGE_SIZES.find((s) => s === pageSize) ?? DEFAULT_QUERY.pageSize,
  };
}

/** Serialises a query, omitting defaults so URLs stay short and shareable. */
export function toAccountQueryParams(query: AccountQuery): Record<string, string | number> {
  const result: Record<string, string | number> = {};
  for (const key of Object.keys(DEFAULT_QUERY) as (keyof AccountQuery)[]) {
    if (query[key] !== DEFAULT_QUERY[key]) {
      result[key] = query[key];
    }
  }
  return result;
}
