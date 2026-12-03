import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { DashboardApi } from '../dashboard.api';
import { loadResource } from '../../../shared/utils/load-resource';
import { SkeletonComponent } from '../../../shared/ui/skeleton.component';
import { StateMessageComponent } from '../../../shared/ui/state-message.component';

@Component({
  selector: 'app-market-intelligence',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, SkeletonComponent, StateMessageComponent],
  template: `
    <section class="card" aria-labelledby="news-title">
      <header><h2 id="news-title">Market Intelligence</h2></header>
      @if (resource.error()) {
        <app-state-message kind="error" message="Could not load news." (retry)="resource.reload()" />
      } @else if (!resource.data()) {
        <app-skeleton [count]="3" [height]="56" />
      } @else {
        <ul>
          @for (item of resource.data(); track item.id) {
            <li>
              <p class="title">{{ item.title }}</p>
              <p class="meta muted">{{ item.source }} · <time [attr.datetime]="item.publishedAt">{{ item.publishedAt | date: 'MMM d' }}</time></p>
            </li>
          }
        </ul>
      }
    </section>
  `,
  styles: `
    :host { display: block; }
    ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 14px; }
    p { margin: 0; }
    .title { font-size: 13px; line-height: 1.4; }
    .meta { font-size: 12px; margin-top: 4px; }
  `,
})
export class MarketIntelligenceComponent {
  private readonly api = inject(DashboardApi);
  protected readonly resource = loadResource(() => null, () => this.api.news());
}
