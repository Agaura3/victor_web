import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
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

interface ReportConfig {
  name: string;
  apiEndpoint: string;
  description: string;
  buttonText: string;
}

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, BottomNavigationComponent, ToastNotificationComponent],
  templateUrl: './reports.html',
  styleUrl: './reports.scss'
})
export class ReportsComponent implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);
  private http = inject(HttpService);
  private cdr = inject(ChangeDetectorRef);
  
  greeting = 'GOOD MORNING!';
  dateTime = '';
  firstName = '';
  stats: DashboardStats | null = null;
  loading = false;
  error: string | null = null;
  
  // Date picker properties
  startDate: string = '';
  endDate: string = '';
  today: string = new Date().toISOString().split('T')[0];
  
  // Report download properties
  downloadingReports: string[] = [];
  
  availableReports: ReportConfig[] = [
    {
      name: 'Visit Trends',
      apiEndpoint: '/reporting/visit-trends',
      description: 'Comprehensive visit trend for each date for the selected date range',
      buttonText: 'Download CSV'
    },
    {
      name: 'Visit Summary Report',
      apiEndpoint: '/reporting/visit-summary',
      description: 'Summary of all visits with duration, status, and completion rates',
      buttonText: 'Download CSV'
    },
    {
      name: 'Check-in/Check-out Report',
      apiEndpoint: '/reporting/checkin-checkout',
      description: 'Detailed timeline of visitor check-ins and check-outs',
      buttonText: 'Download CSV'
    },
    {
      name: 'Purpose Analysis Report',
      apiEndpoint: '/reporting/purpose-analysis',
      description: 'Analysis of visit purposes and meeting outcomes',
      buttonText: 'Download CSV'
    },
    {
      name: 'Overdue Visits Report',
      apiEndpoint: '/reporting/overdue-visits',
      description: 'List of overdue visits with escalation details',
      buttonText: 'Download CSV'
    },
    {
      name: 'Daily Activity Report',
      apiEndpoint: '/reporting/daily-activity',
      description: 'Daily visitor activity summary and trends',
      buttonText: 'Download CSV'
    }
  ];

  ngOnInit() {
    this.updateDateTime();
    this.firstName = this.auth.getFirstName() ?? '';
    
    // Set default date range to last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    this.startDate = thirtyDaysAgo.toISOString().split('T')[0];
    this.endDate = this.today;
    
    // Load dashboard stats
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
    this.cdr.detectChanges();
    
    this.http.get<DashboardStats>('/reporting/dashboard-stats').subscribe({
      next: (data) => {
        this.stats = data;
        this.loading = false;
        this.error = null;
        
        // Force change detection
        setTimeout(() => {
          this.cdr.detectChanges();
        }, 0);
      },
      error: (err) => {
        this.error = 'Failed to load dashboard statistics. Please try again.';
        this.loading = false;
        this.stats = null;
        
        // Force change detection
        setTimeout(() => {
          this.cdr.detectChanges();
        }, 0);
      }
    });
  }

  downloadReport(report: ReportConfig) {
    if (!this.startDate || !this.endDate) {
      return;
    }

    this.downloadingReports.push(report.apiEndpoint);
    
    const params = `?startDate=${this.startDate}&endDate=${this.endDate}`;
    const url = `${report.apiEndpoint}${params}`;
    
    this.http.getBlob(url).subscribe({
      next: (blob) => {
        this.createAndDownloadFile(blob, `${report.name.replace(/\s+/g, '_')}_${this.startDate}_to_${this.endDate}.csv`);
        this.downloadingReports = this.downloadingReports.filter(r => r !== report.apiEndpoint);
      },
      error: (err) => {
        this.downloadingReports = this.downloadingReports.filter(r => r !== report.apiEndpoint);
        // You could add toast notification here for error
      }
    });
  }

  private createAndDownloadFile(blob: Blob, filename: string) {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }

  onLogout() {
    this.auth.clearSession();
    this.router.navigate(['/login']);
  }
}
