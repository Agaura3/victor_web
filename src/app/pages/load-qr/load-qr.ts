import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { HttpService } from '../../common/http.service';
import { NotificationService } from '../../common/notification.service';

@Component({
  selector: 'app-load-qr',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './load-qr.html',
  styleUrl: './load-qr.scss'
})
export class LoadQrComponent {
  private route = inject(ActivatedRoute);
  private httpService = inject(HttpService);
  private cdr = inject(ChangeDetectorRef);
  private notificationService = inject(NotificationService);
  public qrImageUrl: string | null = null;
  public visitId: string | null = null;
  public isLoadingQr = false;
  public hasError = false;
  public isEmailingQr = false;
  public emailError = false;

  constructor() {
    // Get visitId from route parameters
    this.route.params.subscribe(params => {
      this.visitId = params['visitId'];
      console.log('Visit ID received:', this.visitId);
      
      if (this.visitId) {
        this.loadQrImage();
      }
    });
  }

  loadQrImage() {
    if (!this.visitId) {
      console.error('No visitId available');
      return;
    }

    this.isLoadingQr = true;
    this.hasError = false;
    console.log('Loading QR image for visitId:', this.visitId);

    // Create a blob URL for the image
    console.log('Making API call to:', `/visit/${this.visitId}/qr-image`);
    
    // Add a timeout to handle hanging requests
    const timeout = setTimeout(() => {
      console.log('API call timeout - forcing error state');
      this.isLoadingQr = false;
      this.hasError = true;
      this.cdr.detectChanges();
    }, 10000); // 10 second timeout

    this.httpService.getBlob(`/visit/${this.visitId}/qr-image`).subscribe({
      next: (blob: Blob) => {
        clearTimeout(timeout);
        console.log('API call successful, blob received:', blob);
        const imageUrl = URL.createObjectURL(blob);
        this.qrImageUrl = imageUrl;
        console.log('QR image blob created, waiting for image to load...');
        // Don't set isLoadingQr = false here, let the onImageLoad handle it
        this.cdr.detectChanges(); // Trigger change detection to render the image element
        
        // Fallback: if onImageLoad doesn't fire within 3 seconds, force loading to false
        setTimeout(() => {
          if (this.isLoadingQr) {
            console.log('Fallback: Image load timeout, forcing loading to false');
            this.isLoadingQr = false;
            this.cdr.detectChanges();
          }
        }, 3000);
      },
      error: (error: any) => {
        clearTimeout(timeout);
        console.error('Failed to load QR image:', error);
        console.log('Error details:', {
          status: error?.status,
          statusText: error?.statusText,
          message: error?.message,
          error: error
        });
        this.isLoadingQr = false;
        this.hasError = true;
        console.log('Error state set - isLoadingQr:', this.isLoadingQr, 'hasError:', this.hasError);
        this.cdr.detectChanges();
      }
    });
  }

  onImageLoad() {
    console.log('Image loaded in DOM - setting loading to false');
    this.isLoadingQr = false;
    this.hasError = false;
    this.cdr.detectChanges();
    console.log('State after image load - isLoadingQr:', this.isLoadingQr, 'hasError:', this.hasError);
  }

  onImageError() {
    console.error('Image failed to load in DOM');
    this.isLoadingQr = false;
    this.hasError = true;
    this.cdr.detectChanges();
  }

  downloadQrCode() {
    if (!this.qrImageUrl) {
      console.error('No QR image available for download');
      return;
    }

    // Create a temporary anchor element
    const link = document.createElement('a');
    link.href = this.qrImageUrl;
    link.download = `qr-code-${this.visitId}.png`;
    
    // Append to body, click, and remove
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    console.log('QR code download initiated');
    this.notificationService.success('QR Code downloaded successfully!');
  }

  emailQrCode() {
    if (!this.visitId) {
      console.error('No visitId available for email');
      return;
    }

    this.isEmailingQr = true;
    this.emailError = false;
    console.log('Sending email request for visitId:', this.visitId);

    // Add a timeout to handle hanging requests
    const timeout = setTimeout(() => {
      console.log('Email API call timeout - forcing error state');
      this.isEmailingQr = false;
      this.emailError = true;
      this.cdr.detectChanges();
      console.log('Showing timeout error notification...');
      this.notificationService.error('Email request timed out. Please try again.', 10000);
    }, 10000); // 10 second timeout

    this.httpService.post(`/visit/${this.visitId}/send-qr`, {}).subscribe({
      next: (response: any) => {
        clearTimeout(timeout);
        console.log('Email sent successfully:', response);
        this.isEmailingQr = false;
        this.emailError = false;
        this.cdr.detectChanges();
        
        console.log('Showing success notification...');
        this.notificationService.success('QR Code has been sent to your email successfully!', 10000);
      },
      error: (error: any) => {
        clearTimeout(timeout);
        console.error('Failed to send email:', error);
        console.log('Email error details:', {
          status: error?.status,
          statusText: error?.statusText,
          message: error?.message,
          error: error
        });
        this.isEmailingQr = false;
        this.emailError = true;
        this.cdr.detectChanges();
        
        console.log('Showing error notification...');
        this.notificationService.error('Failed to send QR Code to email. Please try again.', 10000);
      }
    });
  }
  
  // Add properties and methods for QR code logic here
} 