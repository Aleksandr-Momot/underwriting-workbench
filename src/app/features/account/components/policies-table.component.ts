import { ChangeDetectionStrategy, Component, ElementRef, Injector, inject, input } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { Policy, PolicyStatus } from '../../../shared/models/models';
import { SkeletonComponent } from '../../../shared/ui/skeleton.component';
import { StateMessageComponent } from '../../../shared/ui/state-message.component';
import { StatusChipComponent } from '../../../shared/ui/status-chip.component';
import { PoliciesStore, PolicySortField } from '../policies.store';
import { PolicyDialogData, PolicyFormDialogComponent } from './policy-form-dialog.component';

@Component({
  selector: 'app-policies-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CurrencyPipe, DatePipe, MatButtonModule, MatIconModule, SkeletonComponent, StateMessageComponent, StatusChipComponent],
  templateUrl: './policies-table.component.html',
  styleUrl: './policies-table.component.scss',
})
export class PoliciesTableComponent {
  protected readonly store = inject(PoliciesStore);
  private readonly dialog = inject(MatDialog);
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly accountId = input.required<number>();

  protected readonly filters: (PolicyStatus | '')[] = ['', 'Active', 'Pending', 'Expired', 'Cancelled'];
  protected readonly columns: { field: PolicySortField; label: string }[] = [
    { field: 'policyNo', label: 'Policy No.' },
    { field: 'lob', label: 'Line of business' },
    { field: 'premium', label: 'Premium' },
    { field: 'status', label: 'Status' },
    { field: 'effective', label: 'Effective' },
    { field: 'expiration', label: 'Expiration' },
  ];

  openForm(policy?: Policy): void {
    const data: PolicyDialogData = { accountId: this.accountId(), policy };
    // The dialog needs PoliciesStore, which lives in this feature's injector, not the root one.
    this.dialog.open(PolicyFormDialogComponent, { data, injector: this.injector, width: '600px', maxWidth: '95vw', autoFocus: 'first-tabbable' });
  }

  protected ariaSort(field: PolicySortField): 'ascending' | 'descending' | 'none' {
    return this.store.sortField() === field ? (this.store.sortDirection() === 'asc' ? 'ascending' : 'descending') : 'none';
  }

  protected sortIcon(field: PolicySortField): string {
    return this.store.sortField() === field ? (this.store.sortDirection() === 'asc' ? 'arrow_upward' : 'arrow_downward') : 'unfold_more';
  }

  protected isPending(policy: Policy): boolean {
    return policy.id < 0;
  }

  // Arrow keys move focus between rows for keyboard users.
  protected onRowKey(event: KeyboardEvent): void {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    const row = (event.target as HTMLElement).closest('tr');
    const sibling = event.key === 'ArrowDown' ? row?.nextElementSibling : row?.previousElementSibling;
    if (sibling instanceof HTMLElement && this.host.nativeElement.contains(sibling)) {
      sibling.focus();
      event.preventDefault();
    }
  }
}
