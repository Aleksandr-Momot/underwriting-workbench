import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router } from '@angular/router';
import { catchError, of } from 'rxjs';
import { AccountsApi } from '../../core/services/accounts.api';
import { Account } from '../../shared/models/models';

/** Loads the account before the route activates; unknown ids redirect to the dashboard. */
export const accountResolver: ResolveFn<Account | RedirectCommand> = (route) => {
  const router = inject(Router);
  const id = Number(route.paramMap.get('id'));
  if (!Number.isInteger(id) || id < 1) {
    return new RedirectCommand(router.parseUrl('/dashboard'));
  }
  return inject(AccountsApi)
    .get(id)
    .pipe(catchError(() => of(new RedirectCommand(router.parseUrl('/dashboard')))));
};
