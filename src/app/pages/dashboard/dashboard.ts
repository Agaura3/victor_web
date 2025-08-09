import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../common/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class DashboardComponent {
  greeting = 'GOOD MORNING!';
  dateTime = '';
  private auth = inject(AuthService);
  private router = inject(Router);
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

  onAddVisitor() {
    this.router.navigate(['/register']);
  }
}


