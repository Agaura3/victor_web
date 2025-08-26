import { Component, ChangeDetectorRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpService } from '../../common/http.service';
import { finalize } from 'rxjs/operators';
import { AuthService } from '../../common/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './login.html',
  styleUrls: ['./login.scss']
})
export class LoginComponent {
  private router = inject(Router);
  private http = inject(HttpService);
  private cdr = inject(ChangeDetectorRef);
  private auth = inject(AuthService);
  
  email = '';
  password = '';
  errorMsg = '';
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
    // Client-side email format validation
    if (!this.isValidEmail(this.email)) {
      this.errorMsg = 'Please enter a valid email address.';
      this.cdr.detectChanges();
      return;
    }
    this.loading = true;
    this.http
      .post<any>('/Auth/login', { email: this.email, password: this.password })
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (res: any) => {
          // Persist full payload including token, user, and expiry
          this.auth.setSession(res);
          this.router.navigate(['/dashboard']);
        },
        error: (err) => {
          if (err && err.error && typeof err.error === 'object' && err.error.message) {
            this.errorMsg = err.error.message;
          } else if (err && err.message) {
            this.errorMsg = err.message;
          } else if (err && err.status === 401) {
            this.errorMsg = 'Invalid email or password.';
          } else {
            this.errorMsg = 'Login failed. Please try again.';
          }
          this.cdr.detectChanges();
        }
      });
  }

  navigateToForgotPassword() {
    this.router.navigate(['/forgot-password']);
  }
} 