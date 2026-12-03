import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

type Tone = 'green' | 'yellow' | 'red' | 'blue' | 'gray';

const TONES: Record<string, Tone> = {
  active: 'green', complete: 'green', low: 'green',
  'at risk': 'yellow', pending: 'yellow', medium: 'yellow',
  lapsed: 'red', expired: 'red', cancelled: 'red', missing: 'red', high: 'red',
};

@Component({
  selector: 'app-status-chip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="chip" [class]="'chip tone-' + tone()">
      @switch (tone()) {
        @case ('green') { <span class="glyph" aria-hidden="true">✓</span> }
        @case ('yellow') { <span class="glyph" aria-hidden="true">!</span> }
        @case ('red') { <span class="glyph" aria-hidden="true">✕</span> }
        @default { <span class="dot" aria-hidden="true"></span> }
      }
      {{ label() }}
    </span>
  `,
  styles: `
    .chip { display: inline-flex; align-items: center; gap: 6px; padding: 2px 10px; border-radius: 999px;
      font-size: 12px; font-weight: 500; border: 1px solid currentColor; white-space: nowrap; }
    .dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
    .glyph { font-size: 10px; line-height: 1; font-weight: 700; }
    .tone-green { color: #3bb979; } .tone-yellow { color: #fdd261; } .tone-red { color: #ff6b6b; }
    .tone-blue { color: #3b82f6; } .tone-gray { color: #94a3b8; }
  `,
})
export class StatusChipComponent {
  readonly label = input.required<string>();
  protected readonly tone = computed<Tone>(() => TONES[this.label().toLowerCase()] ?? 'gray');
}
