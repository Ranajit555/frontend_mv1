import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { NotificationService } from '../services/notification.service';
import { Notification } from '../../../shared/model/notification';
import { DatePipe, NgClass } from '@angular/common';
import { AuthService } from '../../../core/service/auth.service';
import { ToastService } from '../../../core/service/toast.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-notification-center',
  imports: [DatePipe, NgClass],
  templateUrl: './notification-center.html',
  styleUrl: './notification-center.css',
})

export class NotificationCenterComponent implements OnInit, OnDestroy {
  private notificationService = inject(NotificationService);
  private authService = inject(AuthService);
  private toastService = inject(ToastService);

  // Track subscriptions to clean them up on destroy
  private subscriptions: Subscription = new Subscription();

  protected notifications = signal<Notification[]>([]);
  protected loading = signal(false);
  protected error = signal<string | null>(null);
  protected hasFetched = signal(false);
  protected showDropdown = signal(false);
  protected unreadCount = signal(0);

  ngOnInit(): void {
    const userId = this.authService.getUserId();
    if (userId) {
      // 1. Initial Load of Counts (This might be redundant if fetchNotifications handles it)
      // this.notificationService.getUnreadCount(userId).subscribe(); // Removed as fetchNotifications will update count

      // 2. Subscribe to Count updates (This might be redundant if fetchNotifications handles it)
      // this.subscriptions.add(
      //   this.notificationService.unreadCount$.subscribe(count => {
      //     this.unreadCount.set(count);
      //   })
      // );

      // 3. Start SSE connection
      this.notificationService.subscribeToNotifications(userId);

      // 4. Subscribe to Real-Time Notification Stream (WITH DEDUPLICATION)
      this.subscriptions.add(
        this.notificationService.latestNotification$.subscribe(newNotification => {
          if (newNotification) {
            // Deduplication Logic: Check if ID already exists
            this.notifications.update(current => {
              const exists = current.some(n => n.notificationId === newNotification.notificationId);
              if (exists) {
                return current; // Do nothing if it already exists
              }
              return [newNotification, ...current]; // Add to top if new
            });
            this.toastService.showInfo('New Notification: ' + newNotification.message);
          }
        })
      );
    }
  }

  ngOnDestroy(): void {
    // CRITICAL: Close SSE connection and unsubscribe
    this.notificationService.disconnect();
    this.subscriptions.unsubscribe();
  }

  fetchNotifications(): void {
    this.loading.set(true);
    this.error.set(null);
    this.hasFetched.set(true);

    const userId = this.authService.getUserId();
    if (userId) {
      this.notificationService.getAllNotifications(userId).subscribe({
        next: (data: Notification[]) => {
          this.notifications.set(data);
          this.unreadCount.set(data.filter((n: Notification) => n.status === 'UNREAD').length);
          this.loading.set(false);
        },
        error: (err: any) => {
          this.error.set('Could not load notifications from backend.');
          this.loading.set(false);
        }
      });
    } else {
      this.loading.set(false);
    }
  }

  toggleDropdown(): void {
    this.showDropdown.set(!this.showDropdown());
    if (this.showDropdown()) {
      const userId = this.authService.getUserId();
      if (userId) {
        // Refresh full list when opening to ensure sync
        this.notificationService.getAllNotifications(userId).subscribe(data => {
          this.notifications.set(data);
        });
      }
    }
  }

  markAsRead(notification: Notification): void {
    if (notification.status === 'READ' || !notification.notificationId) return;
    this.notificationService.markAsRead(notification.notificationId).subscribe(() => {
      // Update local state to reflect read status
      this.notifications.update(list =>
        list.map(n => n.notificationId === notification.notificationId ? { ...n, status: 'READ' } : n)
      );
    });
  }

  markAllAsRead(): void {
    const userId = this.authService.getUserId();
    if (userId) {
      this.notificationService.markAllAsRead(userId).subscribe(() => {
        this.notifications.update(list => list.map(n => ({ ...n, status: 'READ' })));
      });
    }
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffMins = Math.floor((now.getTime() - date.getTime()) / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString();
  }
}