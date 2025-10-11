import { Component, inject, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../common/auth.service';
import { HttpService } from '../../common/http.service';
import { NotificationService } from '../../common/notification.service';
import { ToastNotificationComponent } from '../../common/toast-notification.component';
import { BottomNavigationComponent } from '../../common/bottom-navigation';
import { Visit, VisitStatus, RegistrationType, VisitPurpose } from './visit.interface';
import * as jsQR from 'jsqr';
import { Subject, debounceTime, takeUntil } from 'rxjs';

export enum FilterType {
  All = 'all',
  CheckedIn = 'checkedIn',
  CheckedOut = 'checkedOut'
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, ToastNotificationComponent, BottomNavigationComponent],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class DashboardComponent implements OnDestroy {
  greeting = 'GOOD MORNING!';
  dateTime = '';
  private auth = inject(AuthService);
  private router = inject(Router);
  private http = inject(HttpService);
  private notificationService = inject(NotificationService);
  private cdr = inject(ChangeDetectorRef);
  private destroy$ = new Subject<void>();
  firstName = '';
  visitors: Visit[] = [];
  loading = false;
  error = '';
  selectedFilter: FilterType = FilterType.All;
  showNameModal = false;
  selectedVisitorName = '';
  showPhotoModal = false;
  selectedPhotoUrl = '';
  searchQuery = ''; // Add search query property
  private searchSubject = new Subject<string>();

  get totalVisitors(): number {
    return this.visitors.length;
  }

  get checkedInVisitors(): number {
    return this.visitors.filter(v => v.status === VisitStatus.CheckedIn).length;
  }

  get checkedOutVisitors(): number {
    return this.visitors.filter(v => v.status === VisitStatus.Completed).length;
  }

  get filteredVisitors(): Visit[] {
    let filtered = this.visitors;
    
    // Apply status filter first
    switch (this.selectedFilter) {
      case FilterType.CheckedIn:
        filtered = filtered.filter(v => v.status === VisitStatus.CheckedIn);
        break;
      case FilterType.CheckedOut:
        filtered = filtered.filter(v => v.status === VisitStatus.Completed);
        break;
      default:
        // Keep all visitors for 'all' filter
        break;
    }
    
    // Apply search filter if there's a search query
    if (this.searchQuery && this.searchQuery.trim()) {
      const query = this.searchQuery.trim().toLowerCase();
      filtered = filtered.filter(visitor => {
        const fullName = `${visitor.visitor.firstName} ${visitor.visitor.lastName}`.toLowerCase();
        const mobile = visitor.visitor.mobile.toLowerCase();
        const passNo = (visitor.passNo || '').toLowerCase();
        
        return fullName.includes(query) || mobile.includes(query) || passNo.includes(query);
      });
    }
    
    return filtered;
  }

  get isAllSelected(): boolean {
    return this.selectedFilter === FilterType.All;
  }

  get isCheckedInSelected(): boolean {
    return this.selectedFilter === FilterType.CheckedIn;
  }

  get isCheckedOutSelected(): boolean {
    return this.selectedFilter === FilterType.CheckedOut;
  }

  onFilterChange(filter: string) {
    this.selectedFilter = filter as FilterType;
  }

  ngOnInit() {
    const now = new Date();
    const hours = now.getHours();
    if (hours < 12) this.greeting = 'GOOD MORNING!';
    else if (hours < 18) this.greeting = 'GOOD AFTERNOON!';
    else this.greeting = 'GOOD EVENING!';

    this.dateTime = now.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: '2-digit' }) +
      ' | ' + now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', hour12: true });

    this.firstName = this.auth.getFirstName() ?? '';
    this.loadVisitors();
    
    // Setup search debouncing
    this.searchSubject.pipe(
      debounceTime(300),
      takeUntil(this.destroy$)
    ).subscribe(query => {
      this.searchQuery = query;
      this.cdr.detectChanges();
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadVisitors() {
    this.loading = true;
    this.error = '';
    
    this.http.get<Visit[]>('/Visit/today').subscribe({
      next: (data) => {
        this.visitors = data;
        this.loading = false;
        this.cdr.detectChanges(); // Force change detection
      },
      error: (error) => {
        console.error('Error loading visitors:', error);
        this.error = 'Failed to load visitor data';
        this.loading = false;
      }
    });
  }

  getVisitorName(visitor: Visit): string {
    return `${visitor.visitor.firstName} ${visitor.visitor.lastName}`;
  }

  getTruncatedVisitorName(visitor: Visit): string {
    const fullName = this.getVisitorName(visitor);
    if (fullName.length > 15) {
      return fullName.substring(0, 12) + '...';
    }
    return fullName;
  }

  getVisitorPurpose(visitor: Visit): string {
    switch (visitor.purpose) {
      case VisitPurpose.Meeting:
        return 'Meeting';
      case VisitPurpose.Interview:
        return 'Interview';
      case VisitPurpose.Service:
        return 'Service';
      case VisitPurpose.Other:
        return visitor.otherPurposeOfVisit || 'Other';
      default:
        return 'Unknown';
    }
  }

  getVisitorStatus(visitor: Visit): string {
    switch (visitor.status) {
      case VisitStatus.Scheduled:
        return 'Scheduled';
      case VisitStatus.CheckedIn:
        return 'Checked In';
      case VisitStatus.Completed:
        return 'Completed';
      case VisitStatus.Cancelled:
        return 'Cancelled';
      case VisitStatus.NoShow:
        return 'No Show';
      default:
        return 'Unknown';
    }
  }

  getRegistrationType(visitor: Visit): string {
    switch (visitor.registrationType) {
      case RegistrationType.DirectCheckIn:
        return 'Direct Check-in';
      case RegistrationType.PreRegistration:
        return 'Pre-registration';
      default:
        return 'Unknown';
    }
  }

  formatTime(timeString: string | null): string {
    if (!timeString) return 'Not set';
    const date = new Date(timeString);
    return date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', hour12: true });
  }

  onCheckOut(visitor: Visit) {
    // Only allow check out if visitor is checked in but not completed
    if (visitor.status !== VisitStatus.CheckedIn) {
      this.notificationService.error('Visitor must be checked in to perform checkout');
      return;
    }

    // Check if visitor purpose is Service - only Service visitors go to check-out page
    if (visitor.purpose === VisitPurpose.Service) {
      // Navigate to check-out page for Service visitors
      this.router.navigate(['/check-out', visitor.id]);
    } else {
      // For non-Service visitors, perform immediate checkout
      this.loading = true;
      
      // Call checkout API
      this.http.post<any>(`/Visit/${visitor.id}/checkout`, {}).subscribe({
        next: (response) => {
          // Update the visit status to Completed
          visitor.status = VisitStatus.Completed;
          visitor.checkOutTime = new Date().toISOString();
          
          this.notificationService.success('Visitor checked out successfully');
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: (error) => {
          this.notificationService.error('Failed to check out visitor. Please try again.');
          this.loading = false;
        }
      });
    }
  }

  onCheckIn(visitor: Visit) {
    // Navigate to check-in page with visitor ID
    this.router.navigate(['/check-in', visitor.id]);
  }

  onLogout() {
    this.auth.clearSession();
    this.router.navigate(['/login']);
  }

  onAddVisitor() {
    this.router.navigate(['/register']);
  }

  async onScanQR() {
    try {
      // Check if the browser supports getUserMedia
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        this.notificationService.error('Camera access is not supported in this browser');
        return;
      }

      // Request camera access
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'environment', // Use back camera if available
          width: { ideal: 1280 },
          height: { ideal: 720 }
        } 
      });

      // Create video element to display camera feed
      const video = document.createElement('video');
      video.srcObject = stream;
      video.setAttribute('playsinline', 'true');
      video.style.width = '100%';
      video.style.height = '100%';

      // Create modal container
      const modal = document.createElement('div');
      modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.9);
        z-index: 1000;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
      `;

      // Create close button
      const closeBtn = document.createElement('button');
      closeBtn.textContent = '✕';
      closeBtn.style.cssText = `
        position: absolute;
        top: 20px;
        right: 20px;
        background: #fff;
        border: none;
        border-radius: 50%;
        width: 40px;
        height: 40px;
        font-size: 20px;
        cursor: pointer;
        z-index: 1001;
      `;

      // Create scan instructions
      const instructions = document.createElement('div');
      instructions.textContent = 'Point camera at QR code to scan';
      instructions.style.cssText = `
        color: #fff;
        font-size: 18px;
        margin-bottom: 20px;
        text-align: center;
      `;

      // Add elements to modal
      modal.appendChild(closeBtn);
      modal.appendChild(instructions);
      modal.appendChild(video);

      // Add modal to body
      document.body.appendChild(modal);

      // Start video
      await video.play();

      // Create canvas for QR code detection
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      
      // Set canvas size to match video dimensions
      const setCanvasSize = () => {
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        console.log('Canvas size set to:', canvas.width, 'x', canvas.height);
      };

      // QR code detection function
      const detectQR = () => {
        if (video.readyState === video.HAVE_ENOUGH_DATA && context) {
          // Set canvas size based on actual video dimensions
          setCanvasSize();
          
          // Draw video frame to canvas
          context.drawImage(video, 0, 0, canvas.width, canvas.height);
          
          // Get image data for QR detection
          const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
          
          // Detect QR code
          const code = jsQR.default(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'dontInvert',
          });

          if (code) {
            // QR code found!
            console.log('QR Code detected:', code.data);
            console.log('QR Code length:', code.data.length);
            console.log('QR Code type:', typeof code.data);
            
            // Stop camera
            stream.getTracks().forEach(track => track.stop());
            
            // Remove modal
            document.body.removeChild(modal);
            
            // Search for visitor using the scanned QR code
            const visitorId = this.findVisitorByQRCode(code.data);
            
            if (visitorId) {
              // Navigate to check-in page with the found visitor ID
              this.router.navigate(['/check-in', visitorId]);
            } else {
              // Show message that visitor was not found
              this.notificationService.error(`QR Code scanned but no matching visitor found for: ${code.data}`);
            }
            
            // Also log to console for debugging
            console.log('QR Code data:', code.data);
            
            return; // Stop detection
          }
        }
        
        // Continue detection if no QR code found
        requestAnimationFrame(detectQR);
      };

      // Start QR detection
      detectQR();

      // Close modal and stop camera when close button is clicked
      closeBtn.onclick = () => {
        stream.getTracks().forEach(track => track.stop());
        document.body.removeChild(modal);
      };

      // Close modal when clicking outside video
      modal.onclick = (e) => {
        if (e.target === modal) {
          stream.getTracks().forEach(track => track.stop());
          document.body.removeChild(modal);
        }
      };

    } catch (error) {
      console.error('Error accessing camera:', error);
      this.notificationService.error('Unable to access camera. Please check permissions.');
    }
  }

  onNameClick(visitor: Visit) {
    const fullName = this.getVisitorName(visitor);
    if (fullName.length > 15) {
      this.selectedVisitorName = fullName;
      this.showNameModal = true;
    }
  }

  closeNameModal() {
    this.showNameModal = false;
    this.selectedVisitorName = '';
  }

  onPhotoClick(visitor: Visit) {
    if (visitor.visitor.photoUrl) {
      this.selectedPhotoUrl = visitor.visitor.photoUrl;
      this.showPhotoModal = true;
    }
  }

  closePhotoModal() {
    this.showPhotoModal = false;
    this.selectedPhotoUrl = '';
  }

  /**
   * Handle search functionality with debouncing
   * @param query - The search query string
   */
  onSearch(query: string) {
    this.searchSubject.next(query);
  }

  /**
   * Handle search icon click - trigger search with current input value
   * @param inputElement - The search input element
   */
  onSearchIconClick(inputElement: HTMLInputElement) {
    // Focus the input field
    inputElement.focus();
    
    // If there's already text, trigger search
    if (inputElement.value.trim()) {
      this.onSearch(inputElement.value);
    }
  }

  /**
   * Clear search and show all visitors
   */
  clearSearch() {
    this.searchQuery = '';
    this.searchSubject.next('');
    this.cdr.detectChanges();
  }

  /**
   * Search for a visitor by QR code input
   * @param qrCodeInput - The QR code string to search for
   * @returns The visitor ID if found, null otherwise
   */
  findVisitorByQRCode(qrCodeInput: string): string | null {
    if (!qrCodeInput || !this.visitors || this.visitors.length === 0) {
      return null;
    }

    // Trim whitespace and convert to lowercase for case-insensitive comparison
    const normalizedInput = qrCodeInput.trim().toLowerCase();
    
    // Search through visitors array
    const matchingVisitor = this.visitors.find(visitor => {
      // Check if the visitor has a QR code and it matches the input
      if (visitor.qrCode && visitor.qrCode.toLowerCase() === normalizedInput) {
        return true;
      }
      
      // Also check if the visitor ID matches (in case QR code contains visitor ID)
      if (visitor.visitorId && visitor.visitorId.toLowerCase() === normalizedInput) {
        return true;
      }
      
      // Check if the pass number matches (if available)
      if (visitor.passNo && visitor.passNo.toLowerCase() === normalizedInput) {
        return true;
      }
      
      return false;
    });

    return matchingVisitor ? matchingVisitor.id : null;
  }



  

}


