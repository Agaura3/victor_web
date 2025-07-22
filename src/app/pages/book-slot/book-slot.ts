import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-book-slot',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './book-slot.html',
  styleUrl: './book-slot.scss'
})
export class BookSlotComponent {
  selectedDate: string = '';
  selectedTime: string = '';
  dates = [
    { label: 'July 08', value: '2024-07-08' },
    { label: 'July 09', value: '2024-07-09' },
    { label: 'July 10', value: '2024-07-10' }
  ];
  times = [
    { label: '10:00 AM', value: '10:00' },
    { label: '11:00 AM', value: '11:00' },
    { label: '12:00 PM', value: '12:00' },
    { label: '01:00 PM', value: '13:00' }
  ];
  onBookSlot() {
    // Booking logic here
    alert(`Slot booked for ${this.selectedDate} at ${this.selectedTime}`);
  }
} 