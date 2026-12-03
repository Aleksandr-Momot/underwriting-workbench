import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { RoleService } from './core/services/role.service';
import { Role } from './shared/models/models';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatIconModule, MatButtonToggleModule],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly roles = inject(RoleService);

  protected readonly navItems = [
    { label: 'Dashboard', icon: 'dashboard', link: '/dashboard' },
    { label: 'Account', icon: 'business', link: '/account/1' },
    { label: 'Policies', icon: 'description', link: null },
    { label: 'Quotes', icon: 'request_quote', link: null },
    { label: 'Analytics', icon: 'insights', link: null },
  ] as const;

  protected setRole(role: Role): void {
    this.roles.setRole(role);
  }
}
