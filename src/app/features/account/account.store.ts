import { Injectable, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { Account, ComplianceItem, PerformancePoint } from '../../shared/models/models';
import { loadResource } from '../../shared/utils/load-resource';
import { AccountApi } from './account.api';

export interface PerformanceSummary {
  totalPremium: number;
  avgLossRatio: number;
  trendPct: number | null;
}

export function summarisePerformance(points: PerformancePoint[]): PerformanceSummary {
  if (points.length === 0) return { totalPremium: 0, avgLossRatio: 0, trendPct: null };
  const totalPremium = points.reduce((sum, p) => sum + p.premium, 0);
  const avgLossRatio = Math.round(points.reduce((sum, p) => sum + p.lossRatio, 0) / points.length);
  const last = points[points.length - 1].premium;
  const previous = points.length > 1 ? points[points.length - 2].premium : 0;
  const trendPct = previous > 0 ? Math.round(((last - previous) / previous) * 100) : null;
  return { totalPremium, avgLossRatio, trendPct };
}

export function complianceScore(items: ComplianceItem[]): number {
  return items.length ? Math.round((items.filter((i) => i.status === 'Complete').length / items.length) * 100) : 0;
}

/** Feature-scoped read state for the account page; the account itself comes from the route resolver. */
@Injectable()
export class AccountStore {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(AccountApi);

  readonly account = toSignal(this.route.data.pipe(map((d) => d['account'] as Account)), {
    initialValue: this.route.snapshot.data['account'] as Account,
  });
  readonly accountId = computed(() => this.account().id);

  readonly performance = loadResource(this.accountId, (id) => this.api.performance(id));
  readonly winnability = loadResource(this.accountId, (id) => this.api.winnability(id));
  readonly compliance = loadResource(this.accountId, (id) => this.api.compliance(id));
  readonly recommendations = loadResource(this.accountId, (id) => this.api.recommendations(id));

  // Charts are aggregated on the client from raw API rows.
  readonly performanceSummary = computed(() => summarisePerformance(this.performance.data() ?? []));
  readonly complianceScore = computed(() => complianceScore(this.compliance.data() ?? []));
}
