import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DashboardApi } from '../dashboard.api';
import { loadResource } from '../../../shared/utils/load-resource';
import { ProgressBarComponent } from '../../../shared/ui/progress-bar.component';
import { SkeletonComponent } from '../../../shared/ui/skeleton.component';
import { StateMessageComponent } from '../../../shared/ui/state-message.component';

@Component({
  selector: 'app-portfolio-goals',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ProgressBarComponent, SkeletonComponent, StateMessageComponent],
  template: `
    <section class="card" aria-labelledby="goals-title">
      <header><h2 id="goals-title">Portfolio Goals</h2></header>
      @if (resource.error()) {
        <app-state-message kind="error" message="Could not load goals." (retry)="resource.reload()" />
      } @else if (!resource.data()) {
        <app-skeleton [count]="4" [height]="48" />
      } @else {
        <ul>
          @for (goal of resource.data(); track goal.id) {
            <li>
              <div class="row">
                <span>{{ goal.label }}</span>
                <span class="muted">{{ goal.current }}{{ goal.unit ? ' ' + goal.unit : '' }} / {{ goal.target }}{{ goal.unit ? ' ' + goal.unit : '' }}</span>
              </div>
              <app-progress-bar [value]="goal.current" [target]="goal.target" [label]="goal.label + ' progress'" />
            </li>
          }
        </ul>
      }
    </section>
  `,
  styles: `
    :host { display: block; height: 100%; }
    section { height: 100%; }
    ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 22px; }
    .row { display: flex; justify-content: space-between; gap: 8px; font-size: 14px; margin-bottom: 8px; flex-wrap: wrap; }
  `,
})
export class PortfolioGoalsComponent {
  private readonly api = inject(DashboardApi);
  protected readonly resource = loadResource(() => null, () => this.api.goals());
}
