import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../common/auth.service';
import { BottomNavigationComponent } from '../../common/bottom-navigation';

@Component({
  selector: 'app-audit-logs',
  standalone: true,
  imports: [CommonModule, BottomNavigationComponent],
  template: `
    <div class="audit-logs-container">
      <div class="header">
        <div class="left">
          <div class="greeting">{{ greeting }}</div>
          <div class="datetime">{{ dateTime }}</div>
        </div>
        <div class="center">
          <img src="assets/full-logo.svg" alt="Infiniti Fine Jewellery" class="brand" />
        </div>
        <div class="right">
          <div class="welcome">Hi, {{ firstName || 'User' }}</div>
          <button class="btn btn-secondary small" (click)="onLogout()">Log Out</button>
        </div>
      </div>

      <div class="content">
        <h2>Audit Logs</h2>
        <p>Audit logs functionality coming soon...</p>
      </div>
    </div>

    <!-- Bottom Navigation -->
    <app-bottom-navigation></app-bottom-navigation>
  `,
  styleUrl: './audit-logs.scss'
})
export class AuditLogsComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  
  greeting = 'GOOD MORNING!';
  dateTime = '';
  firstName = '';

  ngOnInit() {
    const now = new Date();
    const hours = now.getHours();
    if (hours < 12) this.greeting = 'GOOD MORNING!';
    else if (hours < 18) this.greeting = 'GOOD AFTERNOON!';
    else this.greeting = 'GOOD EVENING!';

    this.dateTime = now.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: '2-digit' }) +
      ' | ' + now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', hour12: true });

    this.firstName = this.auth.getFirstName() ?? '';
  }

  onLogout() {
    this.auth.clearSession();
    this.router.navigate(['/login']);
  }
}
