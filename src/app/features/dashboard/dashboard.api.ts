import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { Goal, NewsItem, Page, QueueBucket, WorkItem } from '../../shared/models/models';

@Injectable({ providedIn: 'root' })
export class DashboardApi {
  private readonly api = inject(ApiService);

  workQueue(bucket: QueueBucket, page: number, pageSize: number): Observable<Page<WorkItem>> {
    return this.api.getPage<WorkItem>('workQueue', {
      bucket,
      _sort: 'due',
      _order: 'asc',
      _page: page,
      _limit: pageSize,
    });
  }

  goals(): Observable<Goal[]> {
    return this.api.getCached<Goal[]>('goals');
  }

  news(): Observable<NewsItem[]> {
    return this.api.getCached<NewsItem[]>('news', { _sort: 'publishedAt', _order: 'desc', _limit: 4 });
  }
}
