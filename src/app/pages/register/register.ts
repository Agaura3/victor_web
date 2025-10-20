import { Component, inject, ViewChild, ElementRef, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpService } from '../../common/http.service';
import { RegistrationService } from '../../common/registration.service';
import { NotificationService } from '../../common/notification.service';
import { debounceTime, distinctUntilChanged, switchMap, catchError } from 'rxjs/operators';
import { Subject, of } from 'rxjs';
import { AuthService } from '../../common/auth.service';
import { VisitPurpose } from '../dashboard/visit.interface';
import { VISIT_PURPOSES } from '../../common/constants';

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
export class RegisterComponent implements OnDestroy {
  @ViewChild('videoElement') videoElement!: ElementRef<HTMLVideoElement>;
  @ViewChild('canvasElement') canvasElement!: ElementRef<HTMLCanvasElement>;

  private router = inject(Router);
  private httpService = inject(HttpService);
  private registrationService = inject(RegistrationService);
  private phoneNumberSubject = new Subject<string>();
  private notificationService = inject(NotificationService);
  private cdr = inject(ChangeDetectorRef);
  private auth = inject(AuthService);

  // Context flags
  isAuthenticatedFlow = false;

  // Form fields
  phoneNumber = '';
  firstName = '';
  lastName = '';
  email = '';
  company = '';
  personToMeet = '';
  purposeOfVisit: VisitPurpose = VisitPurpose.Meeting;
  photo: string | null = null;
  photoUrl: string | null = null;
  role = '';
  notes = '';
  otherPurposeOfVisit = '';
  isLoadingVisitor = false;

  // Camera related properties
  isCameraActive = false;
  stream: MediaStream | null = null;

  purposes = VISIT_PURPOSES;

  private clearFormFields() {
    this.firstName = '';
    this.lastName = '';
    this.email = '';
    this.role = '';
    this.notes = '';
    this.otherPurposeOfVisit = '';
  }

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
  ngOnInit() {
    // Determine if this page is being accessed by a logged-in user via auth state
    this.isAuthenticatedFlow = this.auth.isLoggedIn();
  }

  onPhoneNumberChange() {
    // Convert phone number to string for validation
    const phoneNumberStr = String(this.phoneNumber || '');
    
    // Reset loading state if phone number is not 10 digits
    if (!phoneNumberStr || phoneNumberStr.length !== 10 || !/^\d{10}$/.test(phoneNumberStr)) {
      this.isLoadingVisitor = false;
      return;
    }
    
    // Only trigger API call if phone number is exactly 10 digits
    this.phoneNumberSubject.next(phoneNumberStr);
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

  onPurposeSelect(purpose: VisitPurpose) {
    this.purposeOfVisit = purpose;
  }

  onPhotoSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.photo = e.target.result;
        this.photoUrl = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  async onCapturePhoto() {
    try {
      console.log('Camera button clicked, isCameraActive:', this.isCameraActive);
      
      // Check if getUserMedia is supported
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        this.notificationService.error('Camera not supported in this browser.');
        return;
      }
      
      if (!this.isCameraActive) {
        // Start camera
        console.log('Starting camera...');
        await this.startCamera();
      } else {
        // Capture photo
        console.log('Capturing photo...');
        await this.capturePhoto();
      }
    } catch (error) {
      console.error('Camera error:', error);
      this.notificationService.error('Failed to access camera. Please check permissions.');
    }
  }

  private async startCamera() {
    try {
      console.log('Requesting camera access...');
      
      // Request camera access
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user' // Use front camera
        }
      });

      console.log('Camera access granted, stream:', this.stream);

      // Set camera active and trigger change detection
      this.isCameraActive = true;
      
      // Use setTimeout to avoid change detection error
      setTimeout(() => {
        this.cdr.detectChanges();
      }, 0);
      
      // Wait a bit for the DOM to update
      await new Promise(resolve => setTimeout(resolve, 50));
      
      console.log('Video element available:', this.videoElement);
      
      // Set video source
      if (this.videoElement && this.videoElement.nativeElement) {
        const video = this.videoElement.nativeElement;
        console.log('Setting video srcObject...');
        video.srcObject = this.stream;
        
        // Alternative approach: Use canplay event instead of loadedmetadata
        await new Promise<void>((resolve, reject) => {
          const onCanPlay = () => {
            console.log('Video can play');
            video.removeEventListener('canplay', onCanPlay);
            video.removeEventListener('error', onError);
            resolve();
          };
          
          const onError = (error: any) => {
            console.error('Video error:', error);
            video.removeEventListener('canplay', onCanPlay);
            video.removeEventListener('error', onError);
            reject(new Error('Video failed to load'));
          };
          
          video.addEventListener('canplay', onCanPlay);
          video.addEventListener('error', onError);
          
          // Start playing
          video.play().then(() => {
            console.log('Video started playing');
          }).catch(reject);
        });
      } else {
        throw new Error('Video element not available');
      }
    } catch (error) {
      console.error('Error starting camera:', error);
      this.isCameraActive = false;
      this.stream = null;
      
      // Provide more specific error messages
      if (error instanceof DOMException) {
        if (error.name === 'NotAllowedError') {
          this.notificationService.error('Camera access denied. Please allow camera permissions and try again.');
        } else if (error.name === 'NotFoundError') {
          this.notificationService.error('No camera found. Please check your device has a camera.');
        } else {
          this.notificationService.error(`Camera error: ${error.message}`);
        }
      } else {
        this.notificationService.error('Failed to start camera. Please check permissions.');
      }
    }
  }

  private async capturePhoto() {
    if (!this.videoElement || !this.canvasElement || !this.stream) {
      return;
    }

    try {
      const video = this.videoElement.nativeElement;
      const canvas = this.canvasElement.nativeElement;
      const context = canvas.getContext('2d');

      if (!context) {
        throw new Error('Could not get canvas context');
      }

      // Set canvas dimensions to match video
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      // Draw video frame to canvas
      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      // Convert to base64
      const base64Image = canvas.toDataURL('image/jpeg', 0.8);
      
      // Store the captured photo
      this.photo = base64Image;
      this.photoUrl = base64Image;

      // Stop camera
      await this.stopCamera();

    } catch (error) {
      console.error('Error capturing photo:', error);
      this.notificationService.error('Failed to capture photo.');
    }
  }

  private async stopCamera() {
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }
    this.isCameraActive = false;
    
    // Use setTimeout to avoid change detection error
    setTimeout(() => {
      this.cdr.detectChanges();
    }, 0);
  }

  onCancelCapture() {
    this.stopCamera();
  }

  onNext() {
    // Validate required fields
    const requiredFields = [
      { field: 'phoneNumber', value: this.phoneNumber, label: 'Phone Number' },
      { field: 'firstName', value: this.firstName, label: 'First Name' },
      { field: 'lastName', value: this.lastName, label: 'Last Name' }
    ];

    // Only require email when user is not logged in
    if (!this.isAuthenticatedFlow) {
      requiredFields.push({ field: 'email', value: this.email, label: 'Email' });
    }

    const missingFields = requiredFields.filter(field => {
      const value = String(field.value || '');
      return !value || value.trim() === '';
    });

    if (missingFields.length > 0) {
      const missingFieldLabels = missingFields.map(field => field.label).join(', ');
      this.notificationService.error(`Please fill in the following required fields: ${missingFieldLabels}`);
      return;
    }

    // Validate otherPurposeOfVisit when purpose is "Other"
    if (this.purposeOfVisit === VisitPurpose.Other) {
      const otherPurposeValue = String(this.otherPurposeOfVisit || '').trim();
      if (!otherPurposeValue) {
        this.notificationService.error('Please specify the purpose of visit when selecting "Other"');
        return;
      }
    }

    // Validate phone number format (10 digits)
    const phoneNumberStr = String(this.phoneNumber);
    if (!/^\d{10}$/.test(phoneNumberStr)) {
      this.notificationService.error('Please enter a valid 10-digit phone number');
      return;
    }

    // Validate email format only when email is required (not authenticated flow)
    if (!this.isAuthenticatedFlow) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(this.email)) {
        this.notificationService.error('Please enter a valid email address');
        return;
      }
    }

    // Save registration data before navigating
    const registrationData = {
      phoneNumber: phoneNumberStr,
      firstName: this.firstName,
      lastName: this.lastName,
      email: this.isAuthenticatedFlow && (!this.email || this.email.trim() === '') 
        ? 'contact@infinitifj.com' 
        : this.email,
      company: this.company,
      registrationType: this.isAuthenticatedFlow ? 1 : 2,
      personToMeet: this.personToMeet,
      purposeOfVisit: this.purposeOfVisit,
      photo: this.photo,
      photoUrl: this.photoUrl,
      role: this.role,
      notes: this.notes,
      otherPurposeOfVisit: this.otherPurposeOfVisit
    };
    
    this.registrationService.setRegistrationData(registrationData);
    this.router.navigate(['/book-slot']);
  }

  // Clean up camera when component is destroyed
  ngOnDestroy() {
    this.stopCamera();
  }
} 