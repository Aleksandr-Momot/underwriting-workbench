import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { DashboardApi } from '../dashboard.api';
import { QueueBucket } from '../../../shared/models/models';
import { loadResource } from '../../../shared/utils/load-resource';
import { StatusChipComponent } from '../../../shared/ui/status-chip.component';
import { SkeletonComponent } from '../../../shared/ui/skeleton.component';
import { StateMessageComponent } from '../../../shared/ui/state-message.component';

const TABS: { id: QueueBucket; label: string }[] = [
  { id: 'mine', label: 'My Queue' },
  { id: 'team', label: 'Team' },
  { id: 'escalated', label: 'Escalated' },
];

@Component({
  selector: 'app-work-queue',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, RouterLink, MatPaginatorModule, StatusChipComponent, SkeletonComponent, StateMessageComponent],
  template: `
    <section class="card" aria-labelledby="wq-title">
      <header>
        <h2 id="wq-title">Work Queue</h2>
        <!-- eslint-disable-next-line @angular-eslint/template/interactive-supports-focus -->
        <div role="tablist" aria-label="Work queue views" class="tabs" (keydown)="onTabKey($event)">
          @for (tab of tabs; track tab.id) {
            <button type="button" role="tab" class="pill-btn" [id]="'wq-tab-' + tab.id"
                    [attr.aria-selected]="tab.id === bucket()" [attr.aria-controls]="'wq-panel'"
                    [tabindex]="tab.id === bucket() ? 0 : -1" (click)="select(tab.id)">{{ tab.label }}</button>
          }
        </div>
      </header>

      <div id="wq-panel" role="tabpanel" [attr.aria-labelledby]="'wq-tab-' + bucket()" [attr.aria-busy]="resource.loading()">
        @if (resource.error()) {
          <app-state-message kind="error" message="Could not load the work queue." (retry)="resource.reload()" />
        } @else if (!resource.data()) {
          <app-skeleton [count]="5" />
        } @else if (items().length === 0) {
          <app-state-message message="Your queue is clear. Nice work!" />
        } @else {
          <div class="table-scroll">
            <table class="data-table sticky" [class.dim]="resource.loading()">
              <caption class="sr-only">Work items for {{ activeLabel() }}</caption>
              <thead><tr><th scope="col">Type</th><th scope="col">Priority</th><th scope="col">Account</th><th scope="col">Due</th></tr></thead>
              <tbody>
                @for (item of items(); track item.id) {
                  <tr>
                    <td>{{ item.type }}</td>
                    <td><app-status-chip [label]="item.priority" /></td>
                    <td><a class="link" [routerLink]="['/account', item.accountId]">{{ item.account }}</a></td>
                    <td>{{ item.due | date: 'MMM d, y' }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
          <mat-paginator [length]="total()" [pageSize]="pageSize" [pageIndex]="page() - 1" hidePageSize
                         aria-label="Work queue pages" (page)="onPage($event)" />
        }
      </div>
    </section>
  `,
  styles: `
    :host { display: block; }
    .tabs { display: flex; gap: 8px; }
    .link { color: #7fb0ff; text-decoration: none; &:hover { text-decoration: underline; } }
    .dim { opacity: .6; transition: opacity .15s; }
    mat-paginator { background: transparent; }
  `,
})
export class WorkQueueComponent {
  private readonly api = inject(DashboardApi);

  protected readonly tabs = TABS;
  protected readonly pageSize = 5;
  protected readonly bucket = signal<QueueBucket>('mine');
  protected readonly page = signal(1);

  protected readonly resource = loadResource(
    () => ({ bucket: this.bucket(), page: this.page() }),
    ({ bucket, page }) => this.api.workQueue(bucket, page, this.pageSize),
  );

  protected readonly items = computed(() => this.resource.data()?.items ?? []);
  protected readonly total = computed(() => this.resource.data()?.total ?? 0);
  protected readonly activeLabel = computed(() => TABS.find((t) => t.id === this.bucket())?.label ?? '');

  protected select(bucket: QueueBucket): void {
    this.bucket.set(bucket);
    this.page.set(1);
  }

  protected onPage(event: PageEvent): void {
    this.page.set(event.pageIndex + 1);
  }

  // Roving tabindex: arrow keys move between tabs per the WAI-ARIA tabs pattern.
  protected onTabKey(event: KeyboardEvent): void {
    const delta = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!delta) return;
    const index = TABS.findIndex((t) => t.id === this.bucket());
    const next = TABS[(index + delta + TABS.length) % TABS.length];
    this.select(next.id);
    queueMicrotask(() => document.getElementById(`wq-tab-${next.id}`)?.focus());
    event.preventDefault();
  }
}
