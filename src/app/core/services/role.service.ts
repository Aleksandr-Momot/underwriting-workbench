import { Injectable, signal } from '@angular/core';
import { Role } from '../../shared/models/models';

const STORAGE_KEY = 'uw.role';

@Injectable({ providedIn: 'root' })
export class RoleService {
  private readonly _role = signal<Role>(this.read());
  readonly role = this._role.asReadonly();

  setRole(role: Role): void {
    this._role.set(role);
    localStorage.setItem(STORAGE_KEY, role);
  }

  is(role: Role): boolean {
    return this._role() === role;
  }

  private read(): Role {
    return localStorage.getItem(STORAGE_KEY) === 'viewer' ? 'viewer' : 'underwriter';
  }
}
