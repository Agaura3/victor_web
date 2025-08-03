import { Component, inject, OnInit, OnDestroy, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService, Notification } from './notification.service';
import { Subscription } from 'rxjs';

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
  styleUrls: ['./toast-notification.component.scss']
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