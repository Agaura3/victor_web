import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../common/auth.service';
import * as jsQR from 'jsqr';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class DashboardComponent {
  greeting = 'GOOD MORNING!';
  dateTime = '';
  private auth = inject(AuthService);
  private router = inject(Router);
  firstName = '';

  ngOnInit() {
    const now = new Date();
    const hours = now.getHours();
    if (hours < 12) this.greeting = 'GOOD MORNING!';
    else if (hours < 18) this.greeting = 'GOOD AFTERNOON!';
    else this.greeting = 'GOOD EVENING!';

    this.dateTime = now.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: '2-digit' }) +
      ' | ' + now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', hour12: true });

    this.firstName = this.auth.getFirstName() ?? '';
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
        alert('Camera access is not supported in this browser');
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
            
            // Show success message with the actual data
            alert(`QR Code Scanned Successfully!\n\nData: ${code.data}`);
            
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
      alert('Unable to access camera. Please check permissions.');
    }
  }


}


