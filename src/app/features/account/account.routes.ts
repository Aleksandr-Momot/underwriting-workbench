import { Routes } from '@angular/router';
import { Account } from '../../shared/models/models';

export const ACCOUNT_ROUTES: Routes = [
  {
    path: '',
    title: (route) => `${(route.data['account'] as Account).name} · Underwriting Workbench`,
    loadComponent: () => import('./account.page').then((m) => m.AccountPage),
  },
];
