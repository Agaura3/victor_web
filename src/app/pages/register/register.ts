import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-register',
  imports: [],
  templateUrl: './register.html',
  styleUrl: './register.scss'
})
export class RegisterComponent {
  greeting: string;
  dateTime: string;

  constructor(private router: Router) {
    const now = new Date();
    const hours = now.getHours();
    if (hours < 12) {
      this.greeting = 'GOOD MORNING!';
    } else if (hours < 18) {
      this.greeting = 'GOOD AFTERNOON!';
    } else {
      this.greeting = 'GOOD EVENING!';
    }
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric', month: 'long', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hour12: true
    };
    this.dateTime = now.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: '2-digit' }) +
      ' | ' + now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', hour12: true });
  }

  onBookSlot() {
    this.router.navigate(['/register-detail']); // Replace with your actual route
  }
}
