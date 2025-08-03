import { Component, inject, OnInit, OnDestroy, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService, Notification } from './notification.service';
import { Subscription } from 'rxjs';
import { JsonPipe } from '@angular/common';

@Component({
  selector: 'app-toast-notification',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-container">
      <div 
        *ngFor="let notification of notifications; let i = index" 
        class="toast toast-{{ notification.type }}"
      >
        <div class="toast-content">
          <div class="toast-icon">
            <span *ngIf="notification.type === 'success'">✓</span>
            <span *ngIf="notification.type === 'error'">✕</span>
            <span *ngIf="notification.type === 'info'">ℹ</span>
            <span *ngIf="notification.type === 'warning'">⚠</span>
          </div>
          <div class="toast-message">{{ notification.message }}</div>
          <button class="toast-close" (click)="removeNotification(notification.id)">
            ×
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .toast-container {
      position: fixed;
      top: 1rem;
      right: 1rem;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      max-width: 25rem;
    }

    .toast {
      background: white;
      border-radius: 0.5rem;
      box-shadow: 0 0.25rem 0.75rem rgba(0, 0, 0, 0.15);
      border-left: 0.25rem solid;
      animation: slideIn 0.3s ease-out;
      /* Ensure visibility */
      min-height: 3rem;
      margin-bottom: 0.5rem;
      display: block;
    }

    .toast-success {
      border-left-color: #10b981;
    }

    .toast-error {
      border-left-color: #ef4444;
    }

    .toast-info {
      border-left-color: #3b82f6;
    }

    .toast-warning {
      border-left-color: #f59e0b;
    }

    .toast-content {
      display: flex;
      align-items: center;
      padding: 1rem;
      gap: 0.75rem;
    }

    .toast-icon {
      font-size: 1.25rem;
      font-weight: bold;
      min-width: 1.5rem;
      text-align: center;
    }

    .toast-success .toast-icon {
      color: #10b981;
    }

    .toast-error .toast-icon {
      color: #ef4444;
    }

    .toast-info .toast-icon {
      color: #3b82f6;
    }

    .toast-warning .toast-icon {
      color: #f59e0b;
    }

    .toast-message {
      flex: 1;
      font-size: 0.875rem;
      color: #374151;
      line-height: 1.4;
    }

    .toast-close {
      background: none;
      border: none;
      font-size: 1.25rem;
      color: #9ca3af;
      cursor: pointer;
      padding: 0;
      width: 1.5rem;
      height: 1.5rem;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      transition: all 0.2s;
    }

    .toast-close:hover {
      background: #f3f4f6;
      color: #6b7280;
    }

    @keyframes slideIn {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }

    @media (max-width: 640px) {
      .toast-container {
        left: 1rem;
        right: 1rem;
        max-width: none;
      }
    }
  `]
})
export class ToastNotificationComponent implements OnInit, OnDestroy {
  private notificationService = inject(NotificationService);
  private cdr = inject(ChangeDetectorRef);
  private ngZone = inject(NgZone);
  private subscription: Subscription | null = null;
  
  notifications: Notification[] = [];

  ngOnInit() {
    this.subscription = this.notificationService.getNotifications().subscribe(
      notifications => {
        this.ngZone.run(() => {
          this.notifications = notifications;
          this.cdr.detectChanges();
        });
      }
    );
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  removeNotification(id: string) {
    this.notificationService.remove(id);
  }

  trackByFn(index: number, notification: Notification) {
    return notification.id;
  }
} 