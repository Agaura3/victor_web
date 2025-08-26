import { Component, ChangeDetectorRef, inject, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpService } from '../../common/http.service';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './reset-password.html',
  styleUrls: ['./reset-password.scss']
})
export class ResetPasswordComponent implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private http = inject(HttpService);
  private cdr = inject(ChangeDetectorRef);
  
  token = '';
  newPassword = '';
  confirmPassword = '';
  errorMsg = '';
  successMsg = '';
  loading = false;
  tokenValid = false;
  validatingToken = true;

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.token = params['token'] || '';
      if (this.token) {
        this.validateToken();
      } else {
        this.validatingToken = false;
        this.tokenValid = false;
        this.errorMsg = 'No reset token provided.';
      }
    });
  }

  private validateToken() {
    this.validatingToken = true;
    this.errorMsg = '';
    
    this.http
      .post<any>('/Auth/validate-reset-token', { token: this.token })
      .pipe(
        finalize(() => {
          this.validatingToken = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (res: any) => {
          this.tokenValid = true;
        },
        error: (err) => {
          this.tokenValid = false;
          if (err && err.error && typeof err.error === 'object' && err.error.message) {
            this.errorMsg = err.error.message;
          } else if (err && err.message) {
            this.errorMsg = err.message;
          } else if (err && err.status === 400) {
            this.errorMsg = 'Invalid or expired reset token.';
          } else {
            this.errorMsg = 'Failed to validate reset token. Please try again.';
          }
        }
      });
  }

  private validatePasswords(): boolean {
    if (!this.newPassword || this.newPassword.length < 6) {
      this.errorMsg = 'Password must be at least 6 characters long.';
      return false;
    }
    
    if (this.newPassword !== this.confirmPassword) {
      this.errorMsg = 'Passwords do not match.';
      return false;
    }
    
    return true;
  }

  onSubmit(event: Event) {
    event.preventDefault();
    this.errorMsg = '';
    this.successMsg = '';
    
    if (!this.validatePasswords()) {
      this.cdr.detectChanges();
      return;
    }
    
    this.loading = true;
    this.http
      .post<any>('/Auth/reset-password', {
        token: this.token,
        newPassword: this.newPassword,
        confirmPassword: this.confirmPassword
      })
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (res: any) => {
          this.successMsg = 'Your password has been reset successfully! You can now login with your new password.';
          this.newPassword = '';
          this.confirmPassword = '';
          // Don't redirect automatically - let user see success message and choose when to go to login
        },
        error: (err) => {
          if (err && err.error && typeof err.error === 'object' && err.error.message) {
            this.errorMsg = err.error.message;
          } else if (err && err.message) {
            this.errorMsg = err.message;
          } else if (err && err.status === 400) {
            this.errorMsg = 'Invalid token or password requirements not met.';
          } else {
            this.errorMsg = 'Failed to reset password. Please try again.';
          }
        }
      });
  }

  navigateToLogin() {
    this.router.navigate(['/login']);
  }
}
