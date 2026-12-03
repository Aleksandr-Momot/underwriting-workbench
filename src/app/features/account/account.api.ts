import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import {
  ComplianceItem, Message, NewMessage, PerformancePoint, Policy, PolicyDraft, Recommendation, WinnabilityFactor,
} from '../../shared/models/models';

// Policy mutations report failures through the store (rollback + specific toast).
const SILENT = { 'X-Silent': '1' };

@Injectable({ providedIn: 'root' })
export class AccountApi {
  private readonly api = inject(ApiService);

  performance(accountId: number): Observable<PerformancePoint[]> {
    return this.api.get<PerformancePoint[]>('performance', { accountId, _sort: 'order', _order: 'asc' });
  }

  winnability(accountId: number): Observable<WinnabilityFactor[]> {
    return this.api.get<WinnabilityFactor[]>('winnability', { accountId });
  }

  compliance(accountId: number): Observable<ComplianceItem[]> {
    return this.api.get<ComplianceItem[]>('compliance', { accountId });
  }

  recommendations(accountId: number): Observable<Recommendation[]> {
    return this.api.get<Recommendation[]>('recommendations', { accountId });
  }

  messages(accountId: number): Observable<Message[]> {
    return this.api.get<Message[]>('messages', { accountId, _sort: 'sentAt', _order: 'asc' });
  }

  sendMessage(message: NewMessage): Observable<Message> {
    return this.api.post<Message, NewMessage>('messages', message);
  }

  policies(accountId: number): Observable<Policy[]> {
    return this.api.get<Policy[]>('policies', { accountId, _sort: 'effective', _order: 'desc' });
  }

  createPolicy(draft: PolicyDraft): Observable<Policy> {
    return this.api.post<Policy, PolicyDraft>('policies', draft, SILENT);
  }

  updatePolicy(id: number, draft: PolicyDraft): Observable<Policy> {
    return this.api.patch<Policy, PolicyDraft>(`policies/${id}`, draft, SILENT);
  }

  // Silent: validators surface their own inline errors instead of a global toast.
  checkPolicyNumberUnique(policyNo: string, excludeId?: number): Observable<{ unique: boolean }> {
    return this.api.get<{ unique: boolean }>('policies/check-unique', { policyNo, excludeId }, true);
  }
}
