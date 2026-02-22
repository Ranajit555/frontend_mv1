import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, Subject } from 'rxjs';
import { Notification } from '../../../shared/model/notification';

@Injectable({
    providedIn: 'root',
})
export class NotificationService {
    private apiUrl = 'http://localhost:8090/api/notifications'; // Adjust the URL to your backend
    private eventSource: EventSource | null = null;

    unreadCount$ = new BehaviorSubject<number>(0);
    latestNotification$ = new Subject<Notification>();

    constructor(private http: HttpClient) { }

    /**
     * Fetch all notifications for the current user.
     */
    getNotifications(): Observable<Notification[]> {
        return this.http.get<Notification[]>(this.apiUrl);
    }

    /**
     * Fetch all notifications for a specific user.
     */
    getAllNotifications(userId: number): Observable<Notification[]> {
        return this.http.get<Notification[]>(`${this.apiUrl}/user/${userId}`);
    }

    /**
     * Fetch a single notification by ID.
     */
    getNotificationById(id: number): Observable<Notification> {
        return this.http.get<Notification>(`${this.apiUrl}/${id}`);
    }

    /**
     * Mark a notification as read.
     */
    markAsRead(id: number): Observable<void> {
        return this.http.patch<void>(`${this.apiUrl}/${id}/read`, {});
    }

    /**
     * Mark all notifications for a user as read.
     */
    markAllAsRead(userId: number): Observable<void> {
        return this.http.post<void>(`${this.apiUrl}/mark-all-read/${userId}`, {});
    }

    /**
     * Subscribe to real-time notifications via SSE.
     */
    subscribeToNotifications(userId: number): void {
        this.eventSource = new EventSource(`${this.apiUrl}/stream/${userId}`);
        this.eventSource.onmessage = (event) => {
            if (event.data) {
                const notification: Notification = JSON.parse(event.data);
                this.latestNotification$.next(notification);
                this.unreadCount$.next(this.unreadCount$.value + 1);
            }
        };
    }

    /**
     * Disconnect the SSE stream.
     */
    disconnect(): void {
        if (this.eventSource) {
            this.eventSource.close();
            this.eventSource = null;
        }
    }
}
