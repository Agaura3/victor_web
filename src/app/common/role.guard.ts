import { inject } from '@angular/core';
import { CanActivateFn, ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { AuthService } from './auth.service';

/**
 * Guard that checks if the logged-in user's role is allowed for the route.
 * Usage in route: data: { roles: [1,2,3] }
 */
export const roleGuard: CanActivateFn = (route: ActivatedRouteSnapshot): boolean | UrlTree => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const user = auth.getUser();
  const allowedRoles = (route.data?.['roles'] as Array<number | string>) ?? [];

  if (!user) {
    return router.createUrlTree(['/login']);
  }

  // Normalize role to number if possible
  const userRole = typeof user.role === 'string' ? Number(user.role) : Array.isArray(user.role) ? Number(user.role[0]) : user.role;

  if (allowedRoles.length === 0 || allowedRoles.includes(userRole as number)) {
    return true;
  }

  // If role not allowed, redirect to dashboard or login
  return router.createUrlTree(['/dashboard']);
};


