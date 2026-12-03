import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule } from '@angular/material/paginator';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { AccountsListStore } from '../accounts-list.store';
import { PAGE_SIZES, SEGMENTS, STATUSES, TRIAGES } from '../account-query';
import { SkeletonComponent } from '../../../shared/ui/skeleton.component';
import { StateMessageComponent } from '../../../shared/ui/state-message.component';
import { StatusChipComponent } from '../../../shared/ui/status-chip.component';

@Component({
  selector: 'app-my-accounts',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CurrencyPipe, ReactiveFormsModule, RouterLink, MatButtonModule, MatFormFieldModule, MatIconModule, MatInputModule,
    MatPaginatorModule, SkeletonComponent, StateMessageComponent, StatusChipComponent,
  ],
  templateUrl: './my-accounts.component.html',
  styleUrl: './my-accounts.component.scss',
})
export class MyAccountsComponent {
  protected readonly store = inject(AccountsListStore);
  private readonly router = inject(Router);

  protected readonly statuses = STATUSES;
  protected readonly segments = SEGMENTS;
  protected readonly triages = TRIAGES;
  protected readonly pageSizes = [...PAGE_SIZES];
  protected readonly activeId = signal<number | null>(null);

  protected readonly columns = [
    { field: 'name', label: 'Account' },
    { field: 'status', label: 'Status' },
    { field: 'segment', label: 'Segment' },
    { field: 'owner', label: 'Owner' },
    { field: 'triage', label: 'Triage' },
    { field: 'premium', label: 'Premium' },
  ];

  protected readonly search = new FormControl(this.store.query().q, { nonNullable: true });

  constructor() {
    this.search.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((q) => this.store.setFilters({ q: q.trim() }));

    // Keep the input in sync when the URL changes externally (back/forward, clear filters).
    effect(() => {
      const q = this.store.query().q;
      if (q !== this.search.value.trim()) this.search.setValue(q, { emitEvent: false });
    });
  }

  protected onSelect(field: 'status' | 'segment' | 'triage', event: Event): void {
    this.store.setFilters({ [field]: (event.target as HTMLSelectElement).value });
  }

  protected ariaSort(field: string): 'ascending' | 'descending' | 'none' {
    const { sort, order } = this.store.query();
    return sort === field ? (order === 'asc' ? 'ascending' : 'descending') : 'none';
  }

  protected sortIcon(field: string): string {
    const { sort, order } = this.store.query();
    return sort === field ? (order === 'asc' ? 'arrow_upward' : 'arrow_downward') : 'unfold_more';
  }

  protected open(id: number): void {
    void this.router.navigate(['/account', id]);
  }

  // Row-level keyboard support: arrows move focus, Enter opens the account.
  protected onRowKey(event: KeyboardEvent): void {
    const row = (event.target as HTMLElement).closest('tr');
    if (!row) return;
    if (event.key === 'Enter') {
      this.open(Number(row.dataset['rowId']));
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const sibling = event.key === 'ArrowDown' ? row.nextElementSibling : row.previousElementSibling;
      (sibling as HTMLElement | null)?.focus();
      event.preventDefault();
    }
  }
}
