import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { HttpService } from '../../common/http.service';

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
  public qrImageUrl: string | null = null;
  public visitId: string | null = null;
  public isLoadingQr = false;
  public hasError = false;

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
  }
  
  // Add properties and methods for QR code logic here
} 