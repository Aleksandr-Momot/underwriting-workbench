import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="skeleton" role="status" aria-label="Loading">
      @for (row of rows(); track row) {
        <div class="bar" [style.height.px]="height()"></div>
      }
    </div>
  `,
  styles: `
    .skeleton { display: grid; gap: 10px; }
    .bar { border-radius: 8px; background: linear-gradient(90deg, #262c40 25%, #313b54 50%, #262c40 75%);
      background-size: 200% 100%; animation: shimmer 1.4s infinite linear; }
    @keyframes shimmer { to { background-position: -200% 0; } }
    @media (prefers-reduced-motion: reduce) { .bar { animation: none; } }
  `,
})
export class SkeletonComponent {
  readonly count = input(4);
  readonly height = input(40);
  protected readonly rows = computed(() => Array.from({ length: this.count() }, (_, i) => i));
}
