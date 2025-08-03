import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface Notification {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  duration?: number;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notifications = new BehaviorSubject<Notification[]>([]);

  getNotifications() {
    return this.notifications.asObservable();
  }

  show(message: string, type: 'success' | 'error' | 'info' | 'warning' = 'info', duration: number = 5000) {
    const notification: Notification = {
      id: this.generateId(),
      message,
      type,
      duration
    };

    // Defer the update to the next change detection cycle
    setTimeout(() => {
      const currentNotifications = this.notifications.value;
      this.notifications.next([...currentNotifications, notification]);

      // Auto-remove notification after duration
      if (duration > 0) {
        setTimeout(() => {
          this.remove(notification.id);
        }, duration);
      }
    }, 0);
  }

  success(message: string, duration?: number) {
    this.show(message, 'success', duration);
  }

  error(message: string, duration?: number) {
    this.show(message, 'error', duration);
  }

  info(message: string, duration?: number) {
    this.show(message, 'info', duration);
  }

  warning(message: string, duration?: number) {
    this.show(message, 'warning', duration);
  }

  remove(id: string) {
    setTimeout(() => {
      const currentNotifications = this.notifications.value;
      const filteredNotifications = currentNotifications.filter(n => n.id !== id);
      this.notifications.next(filteredNotifications);
    }, 0);
  }

  clear() {
    setTimeout(() => {
      this.notifications.next([]);
    }, 0);
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }
} 