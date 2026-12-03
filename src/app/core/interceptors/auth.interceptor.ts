import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { API_URL } from '../config/api-url.token';
import { RoleService } from '../services/role.service';

// Adds a mock bearer token to every request that targets our API.
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const apiUrl = inject(API_URL);
  if (!req.url.startsWith(apiUrl)) {
    return next(req);
  }
  const role = inject(RoleService).role();
  return next(req.clone({ setHeaders: { Authorization: `Bearer mock-token-${role}` } }));
};
