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
      name: 'Visit Data Download',
      apiEndpoint: '/visit/filter',
      description: 'Download entire visit and and visitor data for the selected date range',
      buttonText: 'Download CSV'
    },
    {
      name: 'Visit Trends',
      apiEndpoint: '/reporting/visit-trends',
      description: 'Comprehensive visit trend for each date for the selected date range',
      buttonText: 'Download CSV'
    },
    {
      name: 'Visitor Trends',
      apiEndpoint: '/reporting/visitor-stats',
      description: 'Summary of all visitors with visit count and completion rates',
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
    this.cdr.detectChanges();
    
    const params = `?fromDate=${this.startDate}&toDate=${this.endDate}`;
    const url = `${report.apiEndpoint}${params}`;
    
    this.http.get<any[]>(url).subscribe({
      next: (data) => {
        const csvContent = this.convertToCSV(data);
        this.createAndDownloadFile(this.createCSVBlob(csvContent), `${report.name.replace(/\s+/g, '_')}_${this.startDate}_to_${this.endDate}.csv`);
        this.downloadingReports = this.downloadingReports.filter(r => r !== report.apiEndpoint);
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.downloadingReports = this.downloadingReports.filter(r => r !== report.apiEndpoint);
        this.cdr.detectChanges();
        // You could add toast notification here for error
      }
    });
  }

  private convertToCSV(data: any[]): string {
    if (!data || data.length === 0) {
      return '';
    }

    // Get headers from the first object
    const headers = Object.keys(data[0]);
    
    // Create CSV header row
    const csvHeader = headers.join(',');
    
    // Create CSV data rows
    const csvRows = data.map(item => {
      return headers.map(header => {
        const value = item[header];
        // Handle values that need quotes (strings with commas, quotes, or newlines)
        if (typeof value === 'string' && (value.includes(',') || value.includes('"') || value.includes('\n'))) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value;
      }).join(',');
    });
    
    // Combine header and data rows
    return [csvHeader, ...csvRows].join('\n');
  }

  private createCSVBlob(csvContent: string): Blob {
    return new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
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
