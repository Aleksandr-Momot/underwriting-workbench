import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-state-message',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatIconModule],
  template: `
    <div class="state" [attr.role]="kind() === 'error' ? 'alert' : 'status'">
      <mat-icon aria-hidden="true">{{ kind() === 'error' ? 'error_outline' : 'inbox' }}</mat-icon>
      <p>{{ message() }}</p>
      @if (kind() === 'error') {
        <button mat-stroked-button type="button" (click)="retry.emit()">Retry</button>
      }
    </div>
  `,
  styles: `
    .state { display: grid; justify-items: center; gap: 8px; padding: 32px 16px; color: #94a3b8; text-align: center; }
    mat-icon { font-size: 36px; width: 36px; height: 36px; }
    p { margin: 0; }
  `,
})
export class StateMessageComponent {
  readonly kind = input<'empty' | 'error'>('empty');
  readonly message = input('Nothing to show yet.');
  readonly retry = output<void>();
}
