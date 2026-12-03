import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { Subject, firstValueFrom, of, throwError } from 'rxjs';
import { ToastService } from '../../core/services/toast.service';
import { Policy, PolicyDraft } from '../../shared/models/models';
import { AccountApi } from './account.api';
import { AccountStore } from './account.store';
import { PoliciesStore } from './policies.store';

const existing = { id: 1, accountId: 1, policyNo: 'POL-001-001', lob: 'Property', premium: 100, status: 'Active', effective: '2026-01-01', expiration: '2027-01-01' } as Policy;
const draft = { ...existing, policyNo: 'POL-009-009', premium: 999 } as PolicyDraft;

function setup(api: Partial<AccountApi>) {
  const toast = { error: vi.fn(), success: vi.fn(), info: vi.fn() };
  TestBed.configureTestingModule({
    providers: [
      PoliciesStore,
      { provide: AccountApi, useValue: { policies: () => of([existing]), ...api } },
      { provide: AccountStore, useValue: { accountId: signal(1) } },
      { provide: ToastService, useValue: toast },
    ],
  });
  const store = TestBed.inject(PoliciesStore);
  TestBed.tick();
  return { store, toast };
}

describe('PoliciesStore optimistic updates', () => {
  it('adds the policy immediately and swaps in the saved one', async () => {
    const saved = { ...draft, id: 50 } as Policy;
    const server = new Subject<Policy>();
    const { store } = setup({ createPolicy: () => server });
    const result = firstValueFrom(store.create(draft));
    expect(store.policies()[0].id).toBeLessThan(0);
    server.next(saved);
    await result;
    expect(store.policies().map((p) => p.id)).toEqual([50, 1]);
  });

  it('rolls back a failed create and shows a toast', async () => {
    const { store, toast } = setup({ createPolicy: () => throwError(() => new Error('500')) });
    await expect(firstValueFrom(store.create(draft))).rejects.toThrow();
    expect(store.policies()).toEqual([existing]);
    expect(toast.error).toHaveBeenCalled();
  });

  it('restores only the edited row when an update fails', async () => {
    const { store } = setup({ updatePolicy: () => throwError(() => new Error('500')) });
    await expect(firstValueFrom(store.update(1, draft))).rejects.toThrow();
    expect(store.policies()[0].premium).toBe(100);
  });

  it('derives active premium and status counts', () => {
    const { store } = setup({});
    expect(store.activePremium()).toBe(100);
    expect(store.countsByStatus()).toEqual({ Active: 1 });
  });
});
