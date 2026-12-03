import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ToastService } from '../services/toast.service';

export function toErrorMessage(error: HttpErrorResponse): string {
  if (error.status === 0) return 'Cannot reach the server. Check your connection and try again.';
  if (error.status === 401 || error.status === 403) return 'You do not have permission to do that.';
  if (error.status === 404) return 'The requested resource was not found.';
  if (error.status >= 500) return 'The server failed to process the request. Please retry.';
  return 'Something went wrong. Please try again.';
}

// Requests can opt out of the global toast (e.g. async validators) via the X-Silent header.
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService);
  const silent = req.headers.has('X-Silent');
  const request = silent ? req.clone({ headers: req.headers.delete('X-Silent') }) : req;

  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      if (!silent) {
        toast.error(toErrorMessage(error));
      }
      return throwError(() => error);
    }),
  );
};
