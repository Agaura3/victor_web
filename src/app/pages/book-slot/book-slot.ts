import { Component, inject, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { RegistrationService } from '../../common/registration.service';
import { HttpService } from '../../common/http.service';
import { VisitPurpose } from '../dashboard/visit.interface';
import { VISIT_PURPOSES } from '../../common/constants';

interface VisitRequest {
  Mobile: string;
  FirstName: string;
  LastName: string;
  Email: string;
  PhotoUrl: string | null;
  Company: string;
  PersonToMeet: string;
  Purpose: number;
  RegistrationType: number;
  OtherPurposeOfVisit: string;
  ScheduledTime: string;
  Role: string;
  Notes: string;
}

interface VisitResponse {
  visitId: string;
  visitorId: string;
  isNewVisitor: boolean;
}

@Component({
  selector: 'app-book-slot',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './book-slot.html',
  styleUrl: './book-slot.scss'
})
export class BookSlotComponent {
  @ViewChild('dateInput', { static: true }) dateInput!: ElementRef<HTMLInputElement>;
  
  private router = inject(Router);
  private registrationService = inject(RegistrationService);
  private httpService = inject(HttpService);

  constructor() {
    // Log registration data on page load
    const registrationData = this.registrationService.getRegistrationData();
    if (registrationData) {
      console.log('Registration Data on Book Slot Page:', registrationData);
    } else {
      console.log('No registration data found on Book Slot page');
    }

    // Set default time based on selected date
    this.setDefaultTime();
  }
  
  minDate: string = new Date().toISOString().split('T')[0];
  selectedDate: string = this.minDate;
  selectedTime: string = '';
  isBooking = false;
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

  private formatScheduledTime(date: string, time: string): string {
    const dateTime = new Date(`${date}T${time}:00`);
    // Format as "YYYY-MM-DD HH:mm:ss.SSS"
    const year = dateTime.getFullYear();
    const month = (dateTime.getMonth() + 1 < 10 ? '0' : '') + (dateTime.getMonth() + 1);
    const day = (dateTime.getDate() < 10 ? '0' : '') + dateTime.getDate();
    const hours = (dateTime.getHours() < 10 ? '0' : '') + dateTime.getHours();
    const minutes = (dateTime.getMinutes() < 10 ? '0' : '') + dateTime.getMinutes();
    const seconds = (dateTime.getSeconds() < 10 ? '0' : '') + dateTime.getSeconds();
    const milliseconds = (dateTime.getMilliseconds() < 100 ? '0' : '') + (dateTime.getMilliseconds() < 10 ? '0' : '') + dateTime.getMilliseconds();
    
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}.${milliseconds}`;
  }

  private setDefaultTime() {
    const today = new Date().toISOString().split('T')[0];
    const currentTime = new Date();
    const currentHour = currentTime.getHours();
    const currentMinute = currentTime.getMinutes();

    if (this.selectedDate === today) {
      // For today, find the next available time slot
      const nextSlot = this.findNextAvailableSlot(currentHour, currentMinute);
      this.selectedTime = nextSlot;
    } else {
      // For future dates, default to 8:00 AM
      this.selectedTime = '08:00';
    }
  }

  private findNextAvailableSlot(currentHour: number, currentMinute: number): string {
    // Find the next available time slot after current time
    for (const timeSlot of this.times) {
      const [hour, minute] = timeSlot.value.split(':').map(Number);
      if (hour > currentHour || (hour === currentHour && minute > currentMinute)) {
        return timeSlot.value;
      }
    }
    // If no future slots today, default to first slot of next day
    return '08:00';
  }

  onDateChange() {
    // When date changes, update the default time
    this.setDefaultTime();
  }

  onBookSlot() {
    const registrationData = this.registrationService.getRegistrationData();
    
    if (!registrationData) {
      console.error('No registration data available');
      return;
    }

    if (!this.selectedDate || !this.selectedTime) {
      console.error('Please select both date and time');
      return;
    }

    const requestData: VisitRequest = {
      Mobile: registrationData.phoneNumber,
      FirstName: registrationData.firstName,
      LastName: registrationData.lastName,
      Email: registrationData.email,
      PhotoUrl: registrationData.photo,
      Company: registrationData.company,
      PersonToMeet: registrationData.personToMeet,
      Purpose: registrationData.purposeOfVisit,
      RegistrationType: registrationData.registrationType || 2,
      OtherPurposeOfVisit: registrationData.otherPurposeOfVisit || '',
      ScheduledTime: this.formatScheduledTime(this.selectedDate, this.selectedTime),
      Role: registrationData.role || '',
      Notes: registrationData.notes || ''
    };

    console.log('Sending visit request:', requestData);
    this.isBooking = true;

    this.httpService.post<VisitResponse>('/visit/visitor-and-visit', requestData).subscribe({
      next: (response: VisitResponse) => {
        console.log('Visit booking successful:', response);
        this.isBooking = false;
        
        // Navigate based on RegistrationType
        if (requestData.RegistrationType === 1) {
          // User is logged-in, navigate to check-in page with visitId
          this.router.navigate(['/check-in', response.visitId]);
        } else {
          // Default case: navigate to load-qr page with visitId
          this.router.navigate(['/load-qr', response.visitId]);
        }
      },
      error: (error: any) => {
        console.error('Visit booking failed:', error);
        this.isBooking = false;
        // Handle error - could show user-friendly message
      }
    });
  }

  triggerDatePicker() {
    if (this.dateInput && this.dateInput.nativeElement) {
      const dateInput = this.dateInput.nativeElement;
      
      // For modern browsers that support showPicker
      if (dateInput.showPicker && typeof dateInput.showPicker === 'function') {
        try {
          dateInput.showPicker();
        } catch (error) {
          // Fallback to click if showPicker fails
          dateInput.click();
        }
      } else {
        // Fallback for older browsers
        dateInput.click();
      }
    }
  }


} 