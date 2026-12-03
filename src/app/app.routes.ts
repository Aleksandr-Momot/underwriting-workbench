import { Routes } from '@angular/router';
import { roleGuard } from './core/guards/role.guard';
import { accountResolver } from './features/account/account.resolver';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  {
    path: 'dashboard',
    title: 'Dashboard · Underwriting Workbench',
    loadChildren: () => import('./features/dashboard/dashboard.routes').then((m) => m.DASHBOARD_ROUTES),
  },
  {
    path: 'account/:id',
    canActivate: [roleGuard],
    data: { roles: ['underwriter'] },
    resolve: { account: accountResolver },
    loadChildren: () => import('./features/account/account.routes').then((m) => m.ACCOUNT_ROUTES),
  },
  { path: '**', redirectTo: 'dashboard' },
];
