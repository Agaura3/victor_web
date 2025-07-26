import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpService } from '../../common/http.service';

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
  
  email = '';
  password = '';
  errorMsg = '';
  loading = false;

  onSubmit(event: Event) {
    event.preventDefault();
    this.errorMsg = '';
    this.loading = true;
    this.http.post<any>('/Auth/login', { email: this.email, password: this.password }).subscribe({
      next: () => {
        this.router.navigate(['/welcome']);
      },
      error: (err) => {
        if (err && err.error && err.error.message) {
          this.errorMsg = err.error.message;
        } else if (err && err.message) {
          this.errorMsg = err.message;
        } else {
          this.errorMsg = 'Login failed. Please try again.';
        }
        this.loading = false;
      },
      complete: () => {
        this.loading = false;
      }
    });
  }
} 