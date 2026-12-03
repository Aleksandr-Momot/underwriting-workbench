import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { PerformancePoint } from '../models/models';

const W = 560;
const H = 220;
const PAD = { top: 16, right: 40, bottom: 28, left: 44 };

// Premium as bars (left axis) with loss ratio as a line (right axis, %).
@Component({
  selector: 'app-performance-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg [attr.viewBox]="'0 0 ' + w + ' ' + h" role="img" [attr.aria-label]="summary()" class="chart">
      @for (tick of ticks(); track tick.y) {
        <line [attr.x1]="pad.left" [attr.x2]="w - pad.right" [attr.y1]="tick.y" [attr.y2]="tick.y" class="grid" />
        <text [attr.x]="pad.left - 8" [attr.y]="tick.y + 4" text-anchor="end" class="label">{{ tick.label }}</text>
      }
      @for (bar of bars(); track bar.month) {
        <rect [attr.x]="bar.x" [attr.y]="bar.y" [attr.width]="bar.width" [attr.height]="bar.height" rx="4" class="bar">
          <title>{{ bar.month }}: {{ bar.premiumLabel }}</title>
        </rect>
        <text [attr.x]="bar.x + bar.width / 2" [attr.y]="h - 8" text-anchor="middle" class="label">{{ bar.month }}</text>
      }
      <polyline [attr.points]="linePoints()" class="line" />
      @for (dot of dots(); track dot.x) {
        <circle [attr.cx]="dot.x" [attr.cy]="dot.y" r="4" class="dot"><title>Loss ratio {{ dot.value }}%</title></circle>
      }
    </svg>
    <div class="legend" aria-hidden="true">
      <span><i class="swatch bar-swatch"></i>Premium</span>
      <span><i class="swatch line-swatch"></i>Loss ratio</span>
    </div>
  `,
  styles: `
    .chart { width: 100%; height: auto; display: block; }
    .grid { stroke: #313b54; stroke-dasharray: 3 4; }
    .label { fill: #94a3b8; font-size: 11px; }
    .bar { fill: #3b82f6; opacity: .85; }
    .line { fill: none; stroke: #fdd261; stroke-width: 2.5; stroke-linejoin: round; }
    .dot { fill: #fdd261; }
    .legend { display: flex; gap: 16px; font-size: 12px; color: #94a3b8; margin-top: 4px; }
    .swatch { display: inline-block; width: 10px; height: 10px; border-radius: 2px; margin-right: 6px; }
    .bar-swatch { background: #3b82f6; } .line-swatch { background: #fdd261; }
  `,
})
export class PerformanceChartComponent {
  readonly data = input.required<PerformancePoint[]>();

  protected readonly w = W;
  protected readonly h = H;
  protected readonly pad = PAD;

  private readonly maxPremium = computed(() => Math.max(1, ...this.data().map((d) => d.premium)));
  private readonly innerH = H - PAD.top - PAD.bottom;
  private readonly step = computed(() => (W - PAD.left - PAD.right) / Math.max(1, this.data().length));

  protected readonly bars = computed(() =>
    this.data().map((d, i) => {
      const height = (d.premium / this.maxPremium()) * this.innerH;
      const width = this.step() * 0.55;
      return {
        month: d.month,
        x: PAD.left + i * this.step() + (this.step() - width) / 2,
        y: PAD.top + this.innerH - height,
        width,
        height,
        premiumLabel: `$${Math.round(d.premium / 1000)}k`,
      };
    }),
  );

  protected readonly dots = computed(() =>
    this.data().map((d, i) => ({
      x: PAD.left + i * this.step() + this.step() / 2,
      y: PAD.top + this.innerH - (d.lossRatio / 100) * this.innerH,
      value: d.lossRatio,
    })),
  );

  protected readonly linePoints = computed(() => this.dots().map((d) => `${d.x},${d.y}`).join(' '));

  protected readonly ticks = computed(() =>
    [0, 0.5, 1].map((r) => ({
      y: PAD.top + this.innerH - r * this.innerH,
      label: `$${Math.round((this.maxPremium() * r) / 1000)}k`,
    })),
  );

  protected readonly summary = computed(
    () => `Monthly premium and loss ratio for the last ${this.data().length} months`,
  );
}
