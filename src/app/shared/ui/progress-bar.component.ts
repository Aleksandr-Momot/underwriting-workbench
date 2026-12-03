import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-progress-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="track" role="progressbar" [attr.aria-label]="label()" aria-valuemin="0" aria-valuemax="100"
         [attr.aria-valuenow]="percent()">
      <div class="fill" [class]="'fill ' + tone()" [style.width.%]="percent()"></div>
    </div>
  `,
  styles: `
    .track { height: 10px; border-radius: 999px; background: #0c0f17; overflow: hidden; }
    .fill { height: 100%; border-radius: 999px; transition: width .3s ease; }
    .green { background: #3bb979; } .yellow { background: #fdd261; } .red { background: #cc0101; }
  `,
})
export class ProgressBarComponent {
  readonly value = input.required<number>();
  readonly target = input.required<number>();
  readonly label = input('Progress');
  protected readonly percent = computed(() =>
    this.target() > 0 ? Math.min(100, Math.round((this.value() / this.target()) * 100)) : 0,
  );
  protected readonly tone = computed(() => (this.percent() >= 90 ? 'green' : this.percent() >= 60 ? 'yellow' : 'red'));
}
