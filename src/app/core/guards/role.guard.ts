import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { RoleService } from '../services/role.service';
import { ToastService } from '../services/toast.service';
import { Role } from '../../shared/models/models';

// Usage: { canActivate: [roleGuard], data: { roles: ['underwriter'] } }
export const roleGuard: CanActivateFn = (route) => {
  const allowed = (route.data['roles'] as Role[] | undefined) ?? [];
  const role = inject(RoleService).role();
  if (allowed.length === 0 || allowed.includes(role)) {
    return true;
  }
  inject(ToastService).error('Your role (viewer) cannot open account details.');
  return inject(Router).createUrlTree(['/dashboard']);
};
