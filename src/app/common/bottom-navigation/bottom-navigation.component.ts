import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../auth.service';

export interface NavigationItem {
  label: string;
  route: string;
  icon: string;
  requiresRole?: number[];
}

@Component({
  selector: 'app-bottom-navigation',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './bottom-navigation.component.html',
  styleUrl: './bottom-navigation.component.scss'
})
export class BottomNavigationComponent {
  private router = inject(Router);
  private auth = inject(AuthService);

  navigationItems: NavigationItem[] = [
    {
      label: 'Visitor Dashboard',
      route: '/dashboard',
      icon: 'assets/visitor.svg',
      requiresRole: [] // All authenticated users can access
    },
    {
      label: 'Reports',
      route: '/reports',
      icon: 'assets/report.svg',
      requiresRole: [] // All authenticated users can access
    },
    {
      label: 'User Management',
      route: '/user',
      icon: 'assets/users.svg',
      requiresRole: [3] // SuperAdmin only
    },
    {
      label: 'Audit Logs',
      route: '/audit-logs',
      icon: 'assets/audit.svg',
      requiresRole: [3] // SuperAdmin only
    }
  ];

  get isAuthenticated(): boolean {
    return this.auth.isLoggedIn() && !this.isPublicPage();
  }

  get filteredNavigationItems(): NavigationItem[] {
    return this.navigationItems.filter(item => this.canAccess(item));
  }

  private isPublicPage(): boolean {
    const publicRoutes = ['/book-slot', '/welcome', '/login', '/register', '/forgot-password', '/reset-password'];
    return publicRoutes.some(route => this.router.url.startsWith(route));
  }

  isActiveRoute(route: string): boolean {
    return this.router.url === route || this.router.url.startsWith(route + '/');
  }

  canAccess(item: NavigationItem): boolean {
    // If no role requirement specified, all authenticated users can access
    if (!item.requiresRole || item.requiresRole.length === 0) return true;
    
    const user = this.auth.getUser();
    if (!user) return false;
    
    // Handle different role formats from the API
    let userRole: number;
    if (typeof user.role === 'string') {
      userRole = Number(user.role);
    } else if (Array.isArray(user.role)) {
      userRole = Number(user.role[0]);
    } else {
      userRole = user.role;
    }
    
    return item.requiresRole.includes(userRole);
  }

  getUserRole(): number | null {
    const user = this.auth.getUser();
    if (!user) return null;
    
    if (typeof user.role === 'string') {
      return Number(user.role);
    } else if (Array.isArray(user.role)) {
      return Number(user.role[0]);
    } else {
      return user.role;
    }
  }

  navigateTo(route: string): void {
    const item = this.navigationItems.find(nav => nav.route === route);
    if (item && this.canAccess(item)) {
      this.router.navigate([route]);
    }
  }
}
