import { Injectable, computed, inject, linkedSignal, signal } from '@angular/core';
import { Observable, catchError, tap, throwError } from 'rxjs';
import { ToastService } from '../../core/services/toast.service';
import { Policy, PolicyDraft, PolicyStatus } from '../../shared/models/models';
import { loadResource } from '../../shared/utils/load-resource';
import { AccountApi } from './account.api';
import { AccountStore } from './account.store';

export type PolicySortField = 'policyNo' | 'lob' | 'premium' | 'status' | 'effective' | 'expiration';

export function sortPolicies(policies: Policy[], field: PolicySortField, direction: 'asc' | 'desc'): Policy[] {
  const factor = direction === 'asc' ? 1 : -1;
  return [...policies].sort((a, b) => {
    const left = a[field];
    const right = b[field];
    const result = typeof left === 'number' && typeof right === 'number' ? left - right : String(left).localeCompare(String(right));
    return result * factor;
  });
}

/**
 * Policies state for one account. Mutations are optimistic: the list updates immediately and is
 * rolled back (only the affected row) if the server rejects the change.
 */
@Injectable()
export class PoliciesStore {
  private readonly api = inject(AccountApi);
  private readonly toast = inject(ToastService);
  private readonly accountStore = inject(AccountStore);

  private readonly resource = loadResource(this.accountStore.accountId, (id) => this.api.policies(id));
  private tempId = 0;

  // Reset from the server whenever a fresh response arrives; mutated locally for optimistic updates.
  readonly policies = linkedSignal<Policy[]>(() => this.resource.data() ?? []);
  readonly loading = this.resource.loading;
  readonly error = this.resource.error;
  readonly initialLoading = computed(() => this.resource.loading() && this.resource.data() === null);

  readonly statusFilter = signal<PolicyStatus | ''>('');
  readonly sortField = signal<PolicySortField>('effective');
  readonly sortDirection = signal<'asc' | 'desc'>('desc');

  readonly visiblePolicies = computed(() => {
    const filter = this.statusFilter();
    const filtered = filter ? this.policies().filter((p) => p.status === filter) : this.policies();
    return sortPolicies(filtered, this.sortField(), this.sortDirection());
  });

  readonly activePremium = computed(() =>
    this.policies().filter((p) => p.status === 'Active').reduce((sum, p) => sum + p.premium, 0),
  );
  readonly countsByStatus = computed(() => {
    const counts: Record<string, number> = {};
    for (const p of this.policies()) counts[p.status] = (counts[p.status] ?? 0) + 1;
    return counts;
  });

  sortBy(field: PolicySortField): void {
    if (this.sortField() === field) {
      this.sortDirection.update((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      this.sortField.set(field);
      this.sortDirection.set('asc');
    }
  }

  reload(): void {
    this.resource.reload();
  }

  create(draft: PolicyDraft): Observable<Policy> {
    const temp: Policy = { ...draft, id: --this.tempId };
    this.policies.update((list) => [temp, ...list]);

    return this.api.createPolicy(draft).pipe(
      tap((saved) => this.policies.update((list) => list.map((p) => (p.id === temp.id ? saved : p)))),
      catchError((error: unknown) => {
        this.policies.update((list) => list.filter((p) => p.id !== temp.id));
        this.toast.error('Policy was not saved. Your changes were rolled back.');
        return throwError(() => error);
      }),
    );
  }

  update(id: number, draft: PolicyDraft): Observable<Policy> {
    const previous = this.policies().find((p) => p.id === id);
    this.policies.update((list) => list.map((p) => (p.id === id ? { ...p, ...draft } : p)));

    return this.api.updatePolicy(id, draft).pipe(
      tap((saved) => this.policies.update((list) => list.map((p) => (p.id === id ? saved : p)))),
      catchError((error: unknown) => {
        if (previous) this.policies.update((list) => list.map((p) => (p.id === id ? previous : p)));
        this.toast.error('Policy update failed. Your changes were rolled back.');
        return throwError(() => error);
      }),
    );
  }
}
