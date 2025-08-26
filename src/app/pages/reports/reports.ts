import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../common/auth.service';
import { HttpService } from '../../common/http.service';
import { BottomNavigationComponent } from '../../common/bottom-navigation';
import { ToastNotificationComponent } from '../../common/toast-notification.component';

interface DashboardStats {
  totalVisitors: number;
  todayVisits: number;
  thisWeekVisits: number;
  thisMonthVisits: number;
  checkedInToday: number;
  completedToday: number;
  pendingVisits: number;
  overdueVisits: number;
}

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, BottomNavigationComponent, ToastNotificationComponent],
  template: `
    <div class="reports-container">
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

      <div class="stats">
        <div class="card total">
          <div class="label">Total Visitors</div>
          <div class="value">{{ stats?.totalVisitors || 0 }}</div>
        </div>
        <div class="card today">
          <div class="label">Today's Visits</div>
          <div class="value">{{ stats?.todayVisits || 0 }}</div>
        </div>
        <div class="card week">
          <div class="label">This Week</div>
          <div class="value">{{ stats?.thisWeekVisits || 0 }}</div>
        </div>
        <div class="card month">
          <div class="label">This Month</div>
          <div class="value">{{ stats?.thisMonthVisits || 0 }}</div>
        </div>
        <div class="card checked-in">
          <div class="label">Checked In Today</div>
          <div class="value">{{ stats?.checkedInToday || 0 }}</div>
        </div>
        <div class="card completed">
          <div class="label">Completed Today</div>
          <div class="value">{{ stats?.completedToday || 0 }}</div>
        </div>
        <div class="card pending">
          <div class="label">Pending Visits</div>
          <div class="value">{{ stats?.pendingVisits || 0 }}</div>
        </div>
        <div class="card overdue">
          <div class="label">Overdue Visits</div>
          <div class="value">{{ stats?.overdueVisits || 0 }}</div>
        </div>
      </div>

      <div class="loading-container" *ngIf="loading">
        <div class="loading-spinner"></div>
        <p>Loading dashboard statistics...</p>
      </div>

      <div class="error-container" *ngIf="error">
        <div class="error-content">
          <h3>Error Loading Reports</h3>
          <p>{{ error }}</p>
          <button class="btn btn-primary" (click)="loadDashboardStats()">Retry</button>
        </div>
      </div>
    </div>

    <!-- Toast Notifications -->
    <app-toast-notification></app-toast-notification>

    <!-- Bottom Navigation -->
    <app-bottom-navigation></app-bottom-navigation>
  `,
  styleUrl: './reports.scss'
})
export class ReportsComponent implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);
  private http = inject(HttpService);
  
  greeting = 'GOOD MORNING!';
  dateTime = '';
  firstName = '';
  stats: DashboardStats | null = null;
  loading = false;
  error: string | null = null;

  ngOnInit() {
    this.updateDateTime();
    this.firstName = this.auth.getFirstName() ?? '';
    this.loadDashboardStats();
    
    // Update time every minute
    setInterval(() => {
      this.updateDateTime();
    }, 60000);
  }

  private updateDateTime() {
    const now = new Date();
    const hours = now.getHours();
    if (hours < 12) this.greeting = 'GOOD MORNING!';
    else if (hours < 18) this.greeting = 'GOOD AFTERNOON!';
    else this.greeting = 'GOOD EVENING!';

    this.dateTime = now.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: '2-digit' }) +
      ' | ' + now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', hour12: true });
  }

  loadDashboardStats() {
    this.loading = true;
    this.error = null;
    
    this.http.get<DashboardStats>('/reporting/dashboard-stats').subscribe({
      next: (data) => {
        this.stats = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load dashboard statistics. Please try again.';
        this.loading = false;
        console.error('Error loading dashboard stats:', err);
      }
    });
  }

  onLogout() {
    this.auth.clearSession();
    this.router.navigate(['/login']);
  }
}
