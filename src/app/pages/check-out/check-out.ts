import { Component, inject, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { HttpService } from '../../common/http.service';
import { NotificationService } from '../../common/notification.service';
import { BottomNavigationComponent } from '../../common/bottom-navigation';

@Component({
  selector: 'app-check-out',
  standalone: true,
  imports: [CommonModule, FormsModule, BottomNavigationComponent],
  templateUrl: './check-out.html',
  styleUrl: './check-out.scss'
})
export class CheckOutComponent implements OnInit {
  @ViewChild('fromDateInput') fromDateInput!: ElementRef<HTMLInputElement>;
  @ViewChild('toDateInput') toDateInput!: ElementRef<HTMLInputElement>;

  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private httpService = inject(HttpService);
  private notificationService = inject(NotificationService);

  // Route parameter
  visitId: string = '';

  // Form fields
  fromDate: string = '';
  toDate: string = '';

  // Computed properties for display
  get formatFromDate(): string {
    if (!this.fromDate) return 'Select Date';
    const date = new Date(this.fromDate);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: '2-digit' 
    });
  }

  get formatToDate(): string {
    if (!this.toDate) return 'Select Date';
    const date = new Date(this.toDate);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: '2-digit' 
    });
  }

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.visitId = params['visitId'];
      if (!this.visitId) {
        this.notificationService.error('Visit ID is required');
        this.router.navigate(['/']);
      }
    });

    // Set default dates to tomorrow and day after tomorrow
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfterTomorrow = new Date(today);
    dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);
    
    this.fromDate = this.formatDateForInput(tomorrow);
    this.toDate = this.formatDateForInput(dayAfterTomorrow);
  }

  private formatDateForInput(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private formatDateForAPI(dateString: string): string {
    // Convert the date string to local date format (YYYY-MM-DD)
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  onSubmit() {
    if (!this.fromDate || !this.toDate) {
      this.notificationService.error('Both From Date and To Date are required');
      return;
    }

    // Validate that fromDate is not after toDate
    if (new Date(this.fromDate) > new Date(this.toDate)) {
      this.notificationService.error('From Date cannot be after To Date');
      return;
    }

    // Prepare data for submission
    const checkOutData = {
      fromDate: this.formatDateForAPI(this.fromDate),
      toDate: this.formatDateForAPI(this.toDate)
    };

    // Submit check-out data
    this.submitCheckOut(checkOutData);
  }

  private submitCheckOut(data: any) {
    const url = `/visit/${this.visitId}/checkout`;
    
    this.httpService.post(url, data).subscribe({
      next: (response) => {
        this.notificationService.success('Check-out completed successfully!');
        
        // Redirect to dashboard or appropriate page
        setTimeout(() => {
          this.router.navigate(['/dashboard']);
        }, 1000);
      },
      error: (error) => {
        this.notificationService.error('Check-out failed. Please try again.');
      }
    });
  }

  onCancel() {
    this.router.navigate(['/dashboard']);
  }

  triggerFromDatePicker() {
    if (this.fromDateInput && this.fromDateInput.nativeElement) {
      const dateInput = this.fromDateInput.nativeElement;
      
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

  triggerToDatePicker() {
    if (this.toDateInput && this.toDateInput.nativeElement) {
      const dateInput = this.toDateInput.nativeElement;
      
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
