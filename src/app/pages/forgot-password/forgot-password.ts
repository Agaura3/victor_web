import { Component, ChangeDetectorRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpService } from '../../common/http.service';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './forgot-password.html',
  styleUrls: ['./forgot-password.scss']
})
export class ForgotPasswordComponent {
  private router = inject(Router);
  private http = inject(HttpService);
  private cdr = inject(ChangeDetectorRef);
  
  email = '';
  errorMsg = '';
  successMsg = '';
  loading = false;

  private isValidEmail(email: string): boolean {
    if (!email) return false;
    const normalized = email.trim();
    // Basic RFC 5322-compatible pattern for most common emails
    const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
    return pattern.test(normalized);
  }

  onSubmit(event: Event) {
    event.preventDefault();
    this.errorMsg = '';
    this.successMsg = '';
    
    // Client-side email format validation
    if (!this.isValidEmail(this.email)) {
      this.errorMsg = 'Please enter a valid email address.';
      this.cdr.detectChanges();
      return;
    }
    
    this.loading = true;
    this.http
      .post<any>('/Auth/forgot-password', { email: this.email })
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (res: any) => {
          this.successMsg = 'Password reset link has been sent to your email address. Please check your inbox.';
          this.email = '';
        },
        error: (err) => {
          if (err && err.error && typeof err.error === 'object' && err.error.message) {
            this.errorMsg = err.error.message;
          } else if (err && err.message) {
            this.errorMsg = err.message;
          } else if (err && err.status === 404) {
            this.errorMsg = 'Email address not found. Please check your email and try again.';
          } else {
            this.errorMsg = 'Failed to send reset link. Please try again.';
          }
          this.cdr.detectChanges();
        }
      });
  }

  navigateToLogin() {
    this.router.navigate(['/login']);
  }
}
