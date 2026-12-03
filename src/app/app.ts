import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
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

  constructor() {
    // Scroll to top only when the path changes; query-param updates (filters, search) keep the position.
    let lastPath = '';
    inject(Router).events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe((e) => {
        const path = e.urlAfterRedirects.split('?')[0];
        if (path !== lastPath) window.scrollTo(0, 0);
        lastPath = path;
      });
  }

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
