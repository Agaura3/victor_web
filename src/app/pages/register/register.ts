import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './register.html',
  styleUrl: './register.scss'
})
export class RegisterComponent {
  private router = inject(Router);

  // Form fields
  phoneNumber = '';
  firstName = '';
  lastName = '';
  email = '';
  company = '';
  personToMeet = '';
  purposeOfVisit = 'Meeting';
  photo: string | null = null;

  purposes = [
    { label: 'Meeting', value: 'Meeting' },
    { label: 'Interview', value: 'Interview' },
    { label: 'Repair & Maintenance', value: 'Repair/Maintenance' },
    { label: 'Others', value: 'Others' }
  ];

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
    alert('Camera integration coming soon!');
  }

  onNext() {
    this.router.navigate(['/book-slot']);
  }
} 