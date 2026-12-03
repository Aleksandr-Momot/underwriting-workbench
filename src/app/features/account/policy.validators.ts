import { AbstractControl, AsyncValidatorFn, ValidationErrors, ValidatorFn } from '@angular/forms';
import { Observable, catchError, map, of, switchMap, timer } from 'rxjs';

export const POLICY_NO_PATTERN = /^POL-\d{3}-\d{3}$/;

/**
 * Async uniqueness check. The timer debounces keystrokes: Angular unsubscribes from the previous
 * pending validation whenever the value changes, which cancels the timer (and any in-flight request).
 * Network failures are treated as "unknown" rather than blocking the user; the server still enforces it.
 */
export function policyNumberUniqueValidator(
  check: (policyNo: string, excludeId?: number) => Observable<{ unique: boolean }>,
  excludeId?: number,
  debounceMs = 400,
): AsyncValidatorFn {
  return (control: AbstractControl): Observable<ValidationErrors | null> => {
    const value = String(control.value ?? '').trim();
    if (!value) return of(null);
    return timer(debounceMs).pipe(
      switchMap(() => check(value, excludeId)),
      map((res) => (res.unique ? null : { notUnique: true })),
      catchError(() => of(null)),
    );
  };
}

/** Group validator: the expiration date must come after the effective date. */
export const expirationAfterEffective: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const effective = group.get('effective')?.value as string;
  const expiration = group.get('expiration')?.value as string;
  return effective && expiration && expiration <= effective ? { dateRange: true } : null;
};
