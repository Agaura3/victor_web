import { Component, inject, ViewChild, ElementRef, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { HttpService } from '../../common/http.service';
import { NotificationService } from '../../common/notification.service';
import { BottomNavigationComponent } from '../../common/bottom-navigation';

@Component({
  selector: 'app-check-in',
  standalone: true,
  imports: [CommonModule, FormsModule, BottomNavigationComponent],
  templateUrl: './check-in.html',
  styleUrl: './check-in.scss'
})
export class CheckInComponent implements OnInit, AfterViewInit {
  @ViewChild('signatureCanvas') signatureCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('signatureInput') signatureInput!: ElementRef<HTMLInputElement>;

  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private httpService = inject(HttpService);
  private notificationService = inject(NotificationService);

  // Route parameter
  visitId: string = '';

  // Form fields
  signature: string = '';
  passNo: string = '';

  // Canvas properties
  private canvas!: HTMLCanvasElement;
  private ctx!: CanvasRenderingContext2D;
  private isDrawing = false;
  private lastX = 0;
  private lastY = 0;

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.visitId = params['visitId'];
      if (!this.visitId) {
        this.notificationService.error('Visit ID is required');
        this.router.navigate(['/']);
      }
    });
  }

  ngAfterViewInit() {
    this.initializeCanvas();
  }

  private initializeCanvas() {
    this.canvas = this.signatureCanvas.nativeElement;
    this.ctx = this.canvas.getContext('2d')!;
    
    // Wait for next tick to ensure DOM is fully rendered
    setTimeout(() => {
      // Set canvas size based on container
      const container = this.canvas.parentElement;
      if (container) {
        this.canvas.width = container.offsetWidth;
        this.canvas.height = 200; // Fixed height
      } else {
        this.canvas.width = 400;
        this.canvas.height = 200;
      }
      
      // Set canvas style
      this.ctx.strokeStyle = '#000';
      this.ctx.lineWidth = 2;
      this.ctx.lineCap = 'round';
      this.ctx.lineJoin = 'round';
      
      // Clear canvas with white background
      this.clearSignature();
    }, 0);
  }

  onMouseDown(event: MouseEvent) {
    this.isDrawing = true;
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;
    
    this.lastX = (event.clientX - rect.left) * scaleX;
    this.lastY = (event.clientY - rect.top) * scaleY;
  }

  onMouseMove(event: MouseEvent) {
    if (!this.isDrawing) return;
    
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;
    
    const currentX = (event.clientX - rect.left) * scaleX;
    const currentY = (event.clientY - rect.top) * scaleY;
    
    this.ctx.beginPath();
    this.ctx.moveTo(this.lastX, this.lastY);
    this.ctx.lineTo(currentX, currentY);
    this.ctx.stroke();
    
    this.lastX = currentX;
    this.lastY = currentY;
  }

  onMouseUp() {
    this.isDrawing = false;
    this.saveSignature();
  }

  onTouchStart(event: TouchEvent) {
    event.preventDefault();
    const touch = event.touches[0];
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;
    
    this.lastX = (touch.clientX - rect.left) * scaleX;
    this.lastY = (touch.clientY - rect.top) * scaleY;
    this.isDrawing = true;
  }

  onTouchMove(event: TouchEvent) {
    event.preventDefault();
    if (!this.isDrawing) return;
    
    const touch = event.touches[0];
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;
    
    const currentX = (touch.clientX - rect.left) * scaleX;
    const currentY = (touch.clientY - rect.top) * scaleY;
    
    this.ctx.beginPath();
    this.ctx.moveTo(this.lastX, this.lastY);
    this.ctx.lineTo(currentX, currentY);
    this.ctx.stroke();
    
    this.lastX = currentX;
    this.lastY = currentY;
  }

  onTouchEnd() {
    this.isDrawing = false;
    this.saveSignature();
  }

  private saveSignature() {
    this.signature = this.canvas.toDataURL('image/png');
  }

  clearSignature() {
    // Clear the canvas
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Set white background
    this.ctx.fillStyle = '#ffffff';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Reset drawing style
    this.ctx.strokeStyle = '#000';
    this.ctx.lineWidth = 2;
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';
    
    this.signature = '';
  }

  onSubmit() {
    if (!this.passNo.trim()) {
      this.notificationService.error('Pass No is required');
      return;
    }

    // Prepare data for submission
    const checkInData: { passNo: string; signature?: string } = {
      passNo: this.passNo.trim()
    };

    // Add signature if available (it's already in base64 format from canvas.toDataURL())
    if (this.signature) {
      // Extract base64 data from data URL (remove "data:image/png;base64," prefix)
      const base64Signature = this.signature.split(',')[1];
      checkInData.signature = base64Signature;
    }

    // Submit check-in data
    this.submitCheckIn(checkInData);
  }

  private submitCheckIn(data: any) {
    const url = `/visit/${this.visitId}/checkin`;
    
    this.httpService.post(url, data).subscribe({
      next: (response) => {
        this.notificationService.success('Check-in completed successfully!');
        
        // Redirect to dashboard or appropriate page
        setTimeout(() => {
          this.router.navigate(['/dashboard']);
        }, 1000);
      },
      error: (error) => {
        this.notificationService.error('Check-in failed. Please try again.');
      }
    });
  }

  onCancel() {
    this.router.navigate(['/dashboard']);
  }
}
