import { convertToParamMap } from '@angular/router';
import { FormControl, FormGroup } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom, of, throwError } from 'rxjs';
import { parseAccountQuery, toAccountQueryParams, DEFAULT_QUERY } from './features/dashboard/account-query';
import { POLICY_NO_PATTERN, expirationAfterEffective, policyNumberUniqueValidator } from './features/account/policy.validators';
import { sortPolicies } from './features/account/policies.store';
import { complianceScore, summarisePerformance } from './features/account/account.store';
import { buildThreads } from './features/account/components/communication.component';
import { toErrorMessage } from './core/interceptors/error.interceptor';
import { Message, Policy } from './shared/models/models';

describe('account query URL mapping', () => {
  it('falls back to defaults for invalid params', () => {
    const q = parseAccountQuery(convertToParamMap({ status: 'Nope', sort: 'hack', page: '-3', pageSize: '999', order: 'x' }));
    expect(q).toEqual(DEFAULT_QUERY);
  });

  it('round-trips a non-default query and omits defaults', () => {
    const params = { q: 'acme', status: 'Active', sort: 'premium', order: 'desc', page: '2', pageSize: '25' };
    const query = parseAccountQuery(convertToParamMap(params));
    expect(query).toMatchObject({ q: 'acme', status: 'Active', sort: 'premium', order: 'desc', page: 2, pageSize: 25 });
    expect(Object.keys(toAccountQueryParams(DEFAULT_QUERY))).toHaveLength(0);
    expect(toAccountQueryParams(query)['page']).toBe(2);
  });
});

describe('policy validators', () => {
  it('accepts only POL-###-### numbers', () => {
    expect(POLICY_NO_PATTERN.test('POL-123-456')).toBe(true);
    expect(POLICY_NO_PATTERN.test('POL-12-456')).toBe(false);
  });

  it('requires expiration after effective date', () => {
    const group = (effective: string, expiration: string) =>
      new FormGroup({ effective: new FormControl(effective), expiration: new FormControl(expiration) });
    expect(expirationAfterEffective(group('2026-01-01', '2026-01-01'))).toEqual({ dateRange: true });
    expect(expirationAfterEffective(group('2026-01-01', '2027-01-01'))).toBeNull();
  });

  it('flags non-unique numbers and tolerates network errors', async () => {
    const control = new FormControl('POL-111-222');
    const taken = policyNumberUniqueValidator(() => of({ unique: false }), undefined, 0);
    expect(await firstValueFrom(taken(control) as never)).toEqual({ notUnique: true });
    const failing = policyNumberUniqueValidator(() => throwError(() => new Error('down')), undefined, 0);
    expect(await firstValueFrom(failing(control) as never)).toBeNull();
  });
});

describe('derived data helpers', () => {
  const policy = (id: number, premium: number): Policy => ({ id, premium }) as Policy;

  it('sorts policies without mutating the input', () => {
    const input = [policy(1, 300), policy(2, 100)];
    expect(sortPolicies(input, 'premium', 'asc').map((p) => p.id)).toEqual([2, 1]);
    expect(input[0].id).toBe(1);
  });

  it('summarises performance and handles empty data', () => {
    expect(summarisePerformance([])).toEqual({ totalPremium: 0, avgLossRatio: 0, trendPct: null });
    const s = summarisePerformance([
      { premium: 100, lossRatio: 50 },
      { premium: 150, lossRatio: 70 },
    ] as never);
    expect(s).toEqual({ totalPremium: 250, avgLossRatio: 60, trendPct: 50 });
  });

  it('computes compliance score', () => {
    expect(complianceScore([])).toBe(0);
    expect(complianceScore([{ status: 'Complete' }, { status: 'Pending' }] as never)).toBe(50);
  });

  it('groups replies under their parent message', () => {
    const msgs = [{ id: 1 }, { id: 2, parentId: 1 }, { id: 3 }] as Message[];
    const threads = buildThreads(msgs);
    expect(threads).toHaveLength(2);
    expect(threads[0].replies.map((m) => m.id)).toEqual([2]);
  });
});

describe('toErrorMessage', () => {
  it('maps network and server errors to friendly text', () => {
    expect(toErrorMessage(new HttpErrorResponse({ status: 0 }))).toMatch(/connect|network/i);
    expect(toErrorMessage(new HttpErrorResponse({ status: 500 }))).toBeTruthy();
  });
});
