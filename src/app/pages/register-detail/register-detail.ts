import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-register-detail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './register-detail.html',
  styleUrl: './register-detail.scss'
})
export class RegisterDetailComponent {
  // Form fields
  phoneNumber = '';
  firstName = '';
  lastName = '';
  email = '';
  company = '';
  personToMeet = '';
  purposeOfVisit = '';
  photo: string | null = null;

  purposes = [
    { label: 'Meeting', value: 'Meeting' },
    { label: 'Interview', value: 'Interview' },
    { label: 'Repair/Maintenance', value: 'Repair/Maintenance' },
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
    // Placeholder for form submission or navigation
    alert('Form submitted! (Integration pending)');
  }
} 