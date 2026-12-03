import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AccountsListStore } from './accounts-list.store';
import { MarketIntelligenceComponent } from './components/market-intelligence.component';
import { MyAccountsComponent } from './components/my-accounts.component';
import { PortfolioGoalsComponent } from './components/portfolio-goals.component';
import { QuickActionsComponent } from './components/quick-actions.component';
import { WorkQueueComponent } from './components/work-queue.component';

@Component({
  selector: 'app-dashboard-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [WorkQueueComponent, PortfolioGoalsComponent, QuickActionsComponent, MarketIntelligenceComponent, MyAccountsComponent],
  providers: [AccountsListStore],
  template: `
    <div class="page">
      <h1 class="sr-only">Dashboard</h1>
      <div class="top">
        <app-work-queue />
        <app-portfolio-goals />
        <div class="side">
          <app-quick-actions />
          <app-market-intelligence />
        </div>
      </div>
      <app-my-accounts />
    </div>
  `,
  styles: `
    .top { display: grid; gap: 24px; grid-template-columns: minmax(0, 3.6fr) minmax(0, 1fr) minmax(0, 1fr); align-items: stretch; }
    .side { display: grid; gap: 24px; align-content: start; }
    @media (max-width: 1280px) {
      .top { grid-template-columns: 1fr 1fr; }
      app-work-queue { grid-column: 1 / -1; }
    }
    @media (max-width: 720px) { .top { grid-template-columns: 1fr; } }
  `,
})
export class DashboardPage {}
