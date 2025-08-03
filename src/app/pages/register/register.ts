import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpService } from '../../common/http.service';
import { RegistrationService } from '../../common/registration.service';
import { NotificationService } from '../../common/notification.service';
import { debounceTime, distinctUntilChanged, switchMap, catchError } from 'rxjs/operators';
import { Subject, of } from 'rxjs';

interface Visitor {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  mobile: string;
  emailConsent: boolean;
  photoUrl: string | null;
  idProofUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './register.html',
  styleUrl: './register.scss'
})
export class RegisterComponent {
  private router = inject(Router);
  private httpService = inject(HttpService);
  private registrationService = inject(RegistrationService);
  private phoneNumberSubject = new Subject<string>();
  private notificationService = inject(NotificationService);

  // Form fields
  phoneNumber = '';
  firstName = '';
  lastName = '';
  email = '';
  company = '';
  personToMeet = '';
  purposeOfVisit = 'Meeting';
  photo: string | null = null;
  isLoadingVisitor = false;

  purposes = [
    { label: 'Meeting', value: 'Meeting' },
    { label: 'Interview', value: 'Interview' },
    { label: 'Repair & Maintenance', value: 'Repair/Maintenance' },
    { label: 'Others', value: 'Others' }
  ];

  constructor() {
    // Set up phone number change detection with debouncing
    this.phoneNumberSubject.pipe(
      debounceTime(500), // Wait 500ms after user stops typing
      distinctUntilChanged(), // Only trigger if value actually changed
      switchMap(phoneNumber => {
        // Set loading state only when we're about to make the API call
        this.isLoadingVisitor = true;
        return this.getVisitorByPhone(phoneNumber).pipe(
          // Handle errors within the switchMap to continue the stream
          catchError((error: any) => {
            console.log('Visitor not found or error occurred:', error);
            // Return null to indicate no visitor found
            return of(null);
          })
        );
      })
    ).subscribe({
      next: (visitor) => {
        this.isLoadingVisitor = false;
        if (visitor) {
          this.populateFormWithVisitorData(visitor);
        } else {
          // Clear form fields when no visitor is found
          this.clearFormFields();
        }
      },
      error: (error) => {
        // This should rarely happen now since we handle errors in switchMap
        this.isLoadingVisitor = false;
        console.log('Unexpected error:', error);
      }
    });
  }

  onPhoneNumberChange() {
    // Reset loading state if phone number is not 10 digits
    if (!this.phoneNumber || this.phoneNumber.length !== 10 || !/^\d{10}$/.test(this.phoneNumber)) {
      this.isLoadingVisitor = false;
      return;
    }
    
    // Only trigger API call if phone number is exactly 10 digits
    this.phoneNumberSubject.next(this.phoneNumber);
  }

  private getVisitorByPhone(phoneNumber: string) {
    return this.httpService.get<Visitor>(`/Visitor/mobile/${phoneNumber}`);
  }

  private populateFormWithVisitorData(visitor: Visitor) {
    this.firstName = visitor.firstName;
    this.lastName = visitor.lastName;
    this.email = visitor.email;
    // Note: We don't populate company and personToMeet as they're not in the API response
    // photoUrl is available but we'll keep the existing photo handling logic
  }

  private clearFormFields() {
    this.firstName = '';
    this.lastName = '';
    this.email = '';
  }

  onPurposeSelect(purpose: string) {
    this.purposeOfVisit = purpose;
  }

  onPhotoSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.photo = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  onCapturePhoto() {
    // Placeholder for camera integration
    this.notificationService.info('Camera integration coming soon!');
  }

  onNext() {
    // Save registration data before navigating
    const registrationData = {
      phoneNumber: this.phoneNumber,
      firstName: this.firstName,
      lastName: this.lastName,
      email: this.email,
      company: this.company,
      personToMeet: this.personToMeet,
      purposeOfVisit: this.purposeOfVisit,
      photo: this.photo
    };
    
    this.registrationService.setRegistrationData(registrationData);
    this.router.navigate(['/book-slot']);
  }
} 