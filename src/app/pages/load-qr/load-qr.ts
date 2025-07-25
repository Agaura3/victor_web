import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-load-qr',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './load-qr.html',
  styleUrl: './load-qr.scss'
})
export class LoadQrComponent {
  public qrImageUrl = 'assets/qr-placeholder.png';
  // Add properties and methods for QR code logic here
} 