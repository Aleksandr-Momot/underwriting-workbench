import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { WinnabilityFactor } from '../models/models';

const R = 54;
const CIRC = 2 * Math.PI * R;

// Gauge for the overall score plus horizontal bars per factor.
@Component({
  selector: 'app-winnability-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="wrap">
      <svg viewBox="0 0 140 140" role="img" [attr.aria-label]="'Overall winnability ' + overall() + ' out of 100'" class="gauge">
        <circle cx="70" cy="70" [attr.r]="r" class="track" />
        <circle cx="70" cy="70" [attr.r]="r" class="value" [class]="'value ' + tone()"
                [attr.stroke-dasharray]="dash()" transform="rotate(-90 70 70)" />
        <text x="70" y="76" text-anchor="middle" class="score">{{ overall() }}</text>
      </svg>
      <ul class="factors">
        @for (f of data(); track f.id) {
          <li>
            <span class="name">{{ f.factor }}</span>
            <span class="track-bar" role="img" [attr.aria-label]="f.factor + ' ' + f.score + ' out of 100'">
              <span class="fill" [style.width.%]="f.score"></span>
            </span>
            <span class="num">{{ f.score }}</span>
          </li>
        }
      </ul>
    </div>
  `,
  styles: `
    .wrap { display: grid; grid-template-columns: 140px 1fr; gap: 20px; align-items: center; }
    .gauge { width: 140px; height: 140px; }
    .track { fill: none; stroke: #0c0f17; stroke-width: 12; }
    .value { fill: none; stroke-width: 12; stroke-linecap: round; transition: stroke-dasharray .4s ease; }
    .green { stroke: #3bb979; } .yellow { stroke: #fdd261; } .red { stroke: #cc0101; }
    .score { fill: #e5e7eb; font-size: 28px; font-weight: 700; }
    .factors { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
    li { display: grid; grid-template-columns: 110px 1fr 28px; gap: 10px; align-items: center; font-size: 13px; }
    .name { color: #94a3b8; }
    .track-bar { height: 8px; border-radius: 999px; background: #0c0f17; overflow: hidden; display: block; }
    .fill { display: block; height: 100%; background: #3b82f6; border-radius: 999px; }
    .num { text-align: right; color: #e5e7eb; }
    @media (max-width: 640px) { .wrap { grid-template-columns: 1fr; justify-items: center; } .factors { width: 100%; } }
  `,
})
export class WinnabilityChartComponent {
  readonly data = input.required<WinnabilityFactor[]>();

  protected readonly r = R;
  protected readonly overall = computed(() => {
    const items = this.data();
    return items.length ? Math.round(items.reduce((sum, f) => sum + f.score, 0) / items.length) : 0;
  });
  protected readonly dash = computed(() => `${(this.overall() / 100) * CIRC} ${CIRC}`);
  protected readonly tone = computed(() => (this.overall() >= 70 ? 'green' : this.overall() >= 50 ? 'yellow' : 'red'));
}
