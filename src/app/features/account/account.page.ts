import { ChangeDetectionStrategy, Component, afterNextRender, inject, viewChild } from '@angular/core';
import { CurrencyPipe, DatePipe, KeyValuePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { PerformanceChartComponent } from '../../shared/charts/performance-chart.component';
import { WinnabilityChartComponent } from '../../shared/charts/winnability-chart.component';
import { SkeletonComponent } from '../../shared/ui/skeleton.component';
import { StateMessageComponent } from '../../shared/ui/state-message.component';
import { StatusChipComponent } from '../../shared/ui/status-chip.component';
import { AccountStore } from './account.store';
import { CommunicationComponent } from './components/communication.component';
import { PoliciesTableComponent } from './components/policies-table.component';
import { PoliciesStore } from './policies.store';

@Component({
  selector: 'app-account-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CurrencyPipe, DatePipe, KeyValuePipe, RouterLink, MatButtonModule, MatIconModule, PerformanceChartComponent, WinnabilityChartComponent,
    SkeletonComponent, StateMessageComponent, StatusChipComponent, CommunicationComponent, PoliciesTableComponent,
  ],
  providers: [AccountStore, PoliciesStore],
  templateUrl: './account.page.html',
  styleUrl: './account.page.scss',
})
export class AccountPage {
  protected readonly store = inject(AccountStore);
  protected readonly policies = inject(PoliciesStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly table = viewChild(PoliciesTableComponent);

  constructor() {
    // Deep link from the dashboard "Add Policy" quick action.
    afterNextRender(() => {
      if (this.route.snapshot.queryParamMap.has('newPolicy')) {
        this.table()?.openForm();
        void this.router.navigate([], { relativeTo: this.route, queryParams: {}, replaceUrl: true });
      }
    });
  }
}
