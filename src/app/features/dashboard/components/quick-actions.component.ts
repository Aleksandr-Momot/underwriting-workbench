import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-quick-actions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule],
  template: `
    <section class="card" aria-labelledby="qa-title">
      <header><h2 id="qa-title">Quick Actions</h2></header>
      <div class="actions">
        @for (action of actions; track action.label) {
          <button type="button" class="action" (click)="action.run()">
            <mat-icon aria-hidden="true">{{ action.icon }}</mat-icon>{{ action.label }}
          </button>
        }
      </div>
    </section>
  `,
  styles: `
    :host { display: block; }
    .actions { display: grid; gap: 12px; }
    .action {
      display: flex; align-items: center; justify-content: center; gap: 8px; height: 40px; border: 0; border-radius: 999px;
      background: var(--uw-blue); color: #fff; font: inherit; font-weight: 500; cursor: pointer;
      &:hover { filter: brightness(1.1); }
    }
  `,
})
export class QuickActionsComponent {
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  protected readonly actions = [
    { label: 'New Quote', icon: 'add_circle', run: () => this.soon('New Quote') },
    { label: 'Add Policy', icon: 'post_add', run: () => void this.router.navigate(['/account', 1], { queryParams: { newPolicy: 1 } }) },
    { label: 'Upload Documents', icon: 'upload_file', run: () => this.soon('Upload Documents') },
    { label: 'Create Task', icon: 'task_alt', run: () => this.soon('Create Task') },
  ];

  private soon(name: string): void {
    this.toast.info(`${name} is outside the scope of this demo.`);
  }
}
