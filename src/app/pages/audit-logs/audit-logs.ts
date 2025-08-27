import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../common/auth.service';
import { HttpService } from '../../common/http.service';
import { BottomNavigationComponent } from '../../common/bottom-navigation';
import { ToastNotificationComponent } from '../../common/toast-notification.component';

interface AuditLog {
  id: string;
  userId: string;
  action: string;
  entityType: string;
  entityId: string;
  oldValues: string | null;
  newValues: string | null;
  ipAddress: string;
  userAgent: string;
  createdAt: string;
}

interface AuditLogFilters {
  fromDate: string;
  toDate: string;
  userId: string;
  action: string;
}

interface UserDto {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: number;
  isActive: boolean;
}

interface UsersResponse {
  users: UserDto[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

@Component({
  selector: 'app-audit-logs',
  standalone: true,
  imports: [CommonModule, FormsModule, BottomNavigationComponent, ToastNotificationComponent],
  templateUrl: './audit-logs.html',
  styleUrl: './audit-logs.scss'
})
export class AuditLogsComponent implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);
  private http = inject(HttpService);
  private cdr = inject(ChangeDetectorRef);
  
  greeting = 'GOOD MORNING!';
  dateTime = '';
  firstName = '';
  
  // Audit logs data
  auditLogs: AuditLog[] = [];
  loading = false;
  error: string | null = null;
  
  // Users data for dropdown
  users: UserDto[] = [];
  
  // Filters
  filters: AuditLogFilters = {
    fromDate: '',
    toDate: '',
    userId: '',
    action: 'All'
  };
  
  // Available actions for filter
  availableActions = [
    'Create', 'Update', 'Delete', 'Login', 'CheckIn', 'CheckOut', 'All'
  ];
  
  // Pagination
  currentPage = 1;
  itemsPerPage = 20;
  totalItems = 0;
  
  // Today's date for date input constraints
  today: string = '';

  ngOnInit() {
    this.updateDateTime();
    this.firstName = this.auth.getFirstName() ?? '';
    
    // Set default date range to last 7 days using local dates
    const today = new Date();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(today.getDate() - 7);
    
    // Format dates as YYYY-MM-DD in local timezone
    this.filters.fromDate = this.formatLocalDate(sevenDaysAgo);
    this.filters.toDate = this.formatLocalDate(today);
    this.today = this.formatLocalDate(today);
    
    // Load users for dropdown
    this.fetchUsers();
    
    // Load initial audit logs
    this.loadAuditLogs();
    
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
    
    // Update today's date for date picker constraints
    this.today = this.formatLocalDate(now);
  }

  loadAuditLogs() {
    console.log('Loading audit logs...');
    this.loading = true;
    this.error = null;
    this.cdr.detectChanges();
    
    let url = '/auditlog?';
    const params = new URLSearchParams();
    
    if (this.filters.fromDate) params.append('from', this.filters.fromDate);
    if (this.filters.toDate) params.append('to', this.filters.toDate);
    if (this.filters.userId) params.append('userId', this.filters.userId);
    if (this.filters.action && this.filters.action !== 'All') params.append('action', this.filters.action);
    
    url += params.toString();
    console.log('API URL:', url);
    
    // Add timeout fallback to ensure loading state is reset
    const timeoutId = setTimeout(() => {
      console.log('Timeout fallback - resetting loading state');
      this.loading = false;
      this.cdr.detectChanges();
    }, 10000); // 10 second timeout
    
    this.http.get<AuditLog[]>(url).subscribe({
      next: (data) => {
        clearTimeout(timeoutId);
        console.log('Audit logs received:', data);
        this.auditLogs = data || [];
        this.totalItems = this.auditLogs.length;
        this.currentPage = 1;
        this.loading = false;
        console.log('Loading state set to:', this.loading);
        this.cdr.detectChanges();
      },
      error: (err) => {
        clearTimeout(timeoutId);
        console.error('Error loading audit logs:', err);
        this.error = 'Failed to load audit logs. Please try again.';
        this.loading = false;
        this.auditLogs = [];
        this.totalItems = 0;
        console.log('Loading state set to:', this.loading);
        this.cdr.detectChanges();
      }
    });
  }

  onFilterChange() {
    // Validate date range
    if (this.filters.fromDate && this.filters.toDate && this.filters.fromDate > this.filters.toDate) {
      this.error = 'From date cannot be after to date';
      return;
    }
    
    this.error = null;
    this.currentPage = 1;
    this.loadAuditLogs();
  }

  clearFilters() {
    const today = new Date();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(today.getDate() - 7);
    
    this.filters = {
      fromDate: this.formatLocalDate(sevenDaysAgo),
      toDate: this.formatLocalDate(today),
      userId: '',
      action: 'All'
    };
    
    this.loadAuditLogs();
  }

  // Pagination methods
  get paginatedLogs(): AuditLog[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    return this.auditLogs.slice(startIndex, endIndex);
  }

  get totalPages(): number {
    return Math.ceil(this.totalItems / this.itemsPerPage);
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  // Utility methods
  getUserName(userId: string): string {
    const user = this.users.find(u => u.id === userId);
    if (user) {
      return `${user.firstName} ${user.lastName}`;
    }
    return userId; // Fallback to userId if user not found
  }

  formatDate(dateString: string): string {
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        return 'Invalid Date';
      }
      return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
    } catch (error) {
      return 'Invalid Date';
    }
  }

  formatJsonValues(jsonString: string | null): string {
    if (!jsonString) return 'N/A';
    try {
      const parsed = JSON.parse(jsonString);
      return Object.entries(parsed)
        .map(([key, value]) => `${key}: ${value}`)
        .join(', ');
    } catch {
      return jsonString;
    }
  }

  getActionColor(action: string): string {
    switch (action) {
      case 'Create': return '#28a745';
      case 'Update': return '#ffc107';
      case 'Delete': return '#dc3545';
      case 'Login': return '#17a2b8';
      case 'Logout': return '#6c757d';
      case 'CheckIn': return '#28a745';
      case 'CheckOut': return '#fd7e14';
      default: return '#6c757d';
    }
  }

  onLogout() {
    this.auth.clearSession();
    this.router.navigate(['/login']);
  }

  private fetchUsers() {
    this.http.get<UsersResponse>('/user?PageSize=10000').subscribe({
      next: (res) => {
        this.users = (res?.users ?? []).map(u => ({
          id: u.id,
          firstName: u.firstName,
          lastName: u.lastName,
          email: u.email,
          role: Number(u.role),
          isActive: !!u.isActive
        }));
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Failed to load users:', err);
      }
    });
  }

  private formatLocalDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
