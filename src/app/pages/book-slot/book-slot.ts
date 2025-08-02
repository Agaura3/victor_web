import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { RegistrationService } from '../../common/registration.service';

@Component({
  selector: 'app-book-slot',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './book-slot.html',
  styleUrl: './book-slot.scss'
})
export class BookSlotComponent {
  private router = inject(Router);
  private registrationService = inject(RegistrationService);

  constructor() {
    // Log registration data on page load
    const registrationData = this.registrationService.getRegistrationData();
    if (registrationData) {
      console.log('Registration Data on Book Slot Page:', registrationData);
      console.log('Visitor Name:', `${registrationData.firstName} ${registrationData.lastName}`);
      console.log('Phone Number:', registrationData.phoneNumber);
      console.log('Email:', registrationData.email);
      console.log('Company:', registrationData.company);
      console.log('Person to Meet:', registrationData.personToMeet);
      console.log('Purpose of Visit:', registrationData.purposeOfVisit);
      console.log('Photo:', registrationData.photo ? 'Photo uploaded' : 'No photo');
    } else {
      console.log('No registration data found on Book Slot page');
    }
  }
  
  minDate: string = new Date().toISOString().split('T')[0];
  selectedDate: string = this.minDate;
  selectedTime: string = '';
  times = [
    { label: '8:00 AM', value: '08:00' },
    { label: '8:30 AM', value: '08:30' },
    { label: '9:00 AM', value: '09:00' },
    { label: '9:30 AM', value: '09:30' },
    { label: '10:00 AM', value: '10:00' },
    { label: '10:30 AM', value: '10:30' },
    { label: '11:00 AM', value: '11:00' },
    { label: '11:30 AM', value: '11:30' },
    { label: '12:00 PM', value: '12:00' },
    { label: '12:30 PM', value: '12:30' },
    { label: '1:00 PM', value: '13:00' },
    { label: '1:30 PM', value: '13:30' },
    { label: '2:00 PM', value: '14:00' },
    { label: '2:30 PM', value: '14:30' },
    { label: '3:00 PM', value: '15:00' },
    { label: '3:30 PM', value: '15:30' },
    { label: '4:00 PM', value: '16:00' },
    { label: '4:30 PM', value: '16:30' },
    { label: '5:00 PM', value: '17:00' },
    { label: '5:30 PM', value: '17:30' },
    { label: '6:00 PM', value: '18:00' },
    { label: '6:30 PM', value: '18:30' },
    { label: '7:00 PM', value: '19:00' },
    { label: '7:30 PM', value: '19:30' },
    { label: '8:00 PM', value: '20:00' }
  ];
  datePipe = new DatePipe('en-US');

  get formattedDate(): string | null {
    return this.selectedDate ? this.datePipe.transform(this.selectedDate, 'MMMM dd') : null;
  }

  get registrationData() {
    return this.registrationService.getRegistrationData();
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