import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-book-slot',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './book-slot.html',
  styleUrl: './book-slot.scss'
})
export class BookSlotComponent {
  minDate: string = new Date().toISOString().split('T')[0];
  selectedDate: string = this.minDate;
  selectedTime: string = '';
  times = [
    { label: '10:00 AM', value: '10:00' },
    { label: '11:00 AM', value: '11:00' },
    { label: '12:00 PM', value: '12:00' },
    { label: '01:00 PM', value: '13:00' }
  ];
  datePipe = new DatePipe('en-US');

  constructor(private router: Router) {

  }

  get formattedDate(): string | null {
    return this.selectedDate ? this.datePipe.transform(this.selectedDate, 'MMMM dd') : null;
  }

  onBookSlot() {
    // Booking logic here
    //alert(`Slot booked for ${this.formattedDate} at ${this.selectedTime}`);
    this.router.navigate(['/load-qr']);
  }

  openDatePicker(input: HTMLInputElement) {
    if (input.showPicker) {
      input.showPicker();
    } else {
      input.click();
    }
  }
} 