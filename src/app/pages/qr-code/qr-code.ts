import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { HttpService } from '../../common/http.service';
import { NotificationService } from '../../common/notification.service';

@Component({
  selector: 'app-qr-code',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './qr-code.html',
  styleUrl: './qr-code.scss'
})
export class QrCodeComponent {
  private route = inject(ActivatedRoute);
  private httpService = inject(HttpService);
  private cdr = inject(ChangeDetectorRef);
  private notificationService = inject(NotificationService);
  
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
        
        this.cdr.detectChanges();
        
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
        this.isLoadingQr = false;
        this.hasError = true;
        this.cdr.detectChanges();
      }
    });
  }

  onImageLoad() {
    console.log('Image loaded in DOM - setting loading to false');
    this.isLoadingQr = false;
    this.hasError = false;
    this.cdr.detectChanges();
  }

  onImageError() {
    console.error('Image failed to load in DOM');
    this.isLoadingQr = false;
    this.hasError = true;
    this.cdr.detectChanges();
  }

  retry() {
    this.loadQrImage();
  }
}
