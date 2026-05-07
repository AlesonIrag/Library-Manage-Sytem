import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, interval } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

export interface Notification {
  id: string;
  type: 'borrow_request' | 'borrow_approved' | 'borrow_denied' | 'book_returned' | 'overdue_reminder' | 'reservation_request' | 'reservation_fulfilled';
  title: string;
  message: string;
  timestamp: Date;
  isRead: boolean;
  recipientType: 'student' | 'admin' | 'faculty';
  recipientId?: string;
  relatedBookId?: string;
  relatedBookTitle?: string;
  relatedStudentId?: string;
  relatedStudentName?: string;
  actionRequired?: boolean;
  actionData?: any;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notifications: Notification[] = [];
  private notificationsSubject = new BehaviorSubject<Notification[]>([]);
  public notifications$ = this.notificationsSubject.asObservable();
  private apiUrl = `${environment.backendUrl}/api/v1/notifications`;

  constructor(private http: HttpClient) {
    // Poll for new notifications every 30 seconds
    interval(30000).subscribe(() => {
      this.refreshNotifications();
    });
  }

  // Get all notifications
  getNotifications(): Observable<Notification[]> {
    return this.notifications$;
  }

  // Get unread notifications count
  getUnreadCount(): Observable<number> {
    return new Observable(observer => {
      this.notifications$.subscribe(notifications => {
        const unreadCount = notifications.filter(n => !n.isRead).length;
        observer.next(unreadCount);
      });
    });
  }

  // Refresh notifications from database
  private refreshNotifications(): void {
    // This will be called by individual dashboard components
    // based on their current user context
  }

  // Add new notification
  addNotification(notification: Omit<Notification, 'id' | 'timestamp' | 'isRead'>): Observable<any> {
    const notificationData = {
      recipientId: notification.recipientId || 'admin',
      recipientType: this.capitalizeFirst(notification.recipientType),
      title: notification.title,
      message: notification.message
    };

    return new Observable(observer => {
      this.http.post(`${this.apiUrl}/create`, notificationData).subscribe({
        next: (response: any) => {
          console.log('📢 New notification created in database:', response);
          // Refresh notifications for all recipients
          this.refreshNotifications();
          observer.next(response);
          observer.complete();
        },
        error: (error) => {
          console.error('❌ Error creating notification:', error);
          observer.error(error);
        }
      });
    });
  }

  private capitalizeFirst(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  // Mark notification as read
  markAsRead(notificationId: string): void {
    this.http.put(`${this.apiUrl}/${notificationId}/read`, {}).subscribe({
      next: (response: any) => {
        console.log('✅ Notification marked as read:', response);
        // Update local state
        const notification = this.notifications.find(n => n.id === notificationId);
        if (notification) {
          notification.isRead = true;
          this.notificationsSubject.next([...this.notifications]);
        }
      },
      error: (error) => {
        console.error('❌ Error marking notification as read:', error);
      }
    });
  }

  // Mark all notifications as read
  markAllAsRead(recipientType?: string, recipientId?: string): void {
    if (!recipientType || !recipientId) {
      // Fallback to local update if no recipient info
      this.notifications.forEach(n => n.isRead = true);
      this.notificationsSubject.next([...this.notifications]);
      return;
    }

    this.http.put(`${this.apiUrl}/read-all/${recipientType}/${recipientId}`, {}).subscribe({
      next: (response: any) => {
        console.log('✅ All notifications marked as read:', response);
        // Update local state
        this.notifications.forEach(n => n.isRead = true);
        this.notificationsSubject.next([...this.notifications]);
      },
      error: (error) => {
        console.error('❌ Error marking all notifications as read:', error);
      }
    });
  }

  // Delete notification
  deleteNotification(notificationId: string): void {
    this.http.delete(`${this.apiUrl}/${notificationId}`).subscribe({
      next: (response: any) => {
        console.log('✅ Notification deleted:', response);
        // Update local state
        this.notifications = this.notifications.filter(n => n.id !== notificationId);
        this.notificationsSubject.next([...this.notifications]);
      },
      error: (error) => {
        console.error('❌ Error deleting notification:', error);
      }
    });
  }

  // Clear all notifications (not implemented for database version)
  clearAllNotifications(): void {
    console.warn('Clear all notifications not implemented for database version');
  }

  // Get notifications for specific recipient
  getNotificationsForRecipient(recipientType: 'student' | 'admin' | 'faculty', recipientId?: string): Observable<Notification[]> {
    const capitalizedType = this.capitalizeFirst(recipientType);
    const url = recipientId ? 
      `${this.apiUrl}/${capitalizedType}/${recipientId}` : 
      `${this.apiUrl}/admin/all`;

    return new Observable(observer => {
      this.http.get<any>(url).subscribe({
        next: (response) => {
          if (response.success) {
            const notifications = response.notifications.map((n: any) => ({
              id: n.NotificationID.toString(),
              type: 'borrow_request', // Default type, can be enhanced
              title: n.Title,
              message: n.Message,
              timestamp: new Date(n.CreatedAt),
              isRead: Boolean(n.IsRead),
              recipientType: n.RecipientType.toLowerCase(),
              recipientId: n.RecipientID,
              actionRequired: false
            }));
            
            // Update local state
            this.notifications = notifications;
            this.notificationsSubject.next(notifications);
            
            observer.next(notifications);
          } else {
            observer.next([]);
          }
          observer.complete();
        },
        error: (error) => {
          console.error('❌ Error fetching notifications:', error);
          observer.next([]);
          observer.complete();
        }
      });
    });
  }

  // Create borrow request notification for admin
  createBorrowRequestNotification(studentName: string, studentId: string, bookTitle: string, bookId: string): void {
    this.addNotification({
      type: 'borrow_request',
      title: 'New Borrow Request',
      message: `${studentName} wants to borrow "${bookTitle}"`,
      recipientType: 'admin',
      recipientId: 'admin',
      relatedBookId: bookId,
      relatedBookTitle: bookTitle,
      relatedStudentId: studentId,
      relatedStudentName: studentName,
      actionRequired: true,
      actionData: {
        studentId,
        studentName,
        bookId,
        bookTitle,
        requestType: 'borrow'
      }
    }).subscribe();
  }

  // Create borrow approval notification for student
  createBorrowApprovalNotification(studentId: string, bookTitle: string, bookId: string): void {
    this.addNotification({
      type: 'borrow_approved',
      title: 'Borrow Request Approved',
      message: `Your request to borrow "${bookTitle}" has been approved by the librarian`,
      recipientType: 'student',
      recipientId: studentId,
      relatedBookId: bookId,
      relatedBookTitle: bookTitle,
      actionRequired: false
    }).subscribe();
  }

  // Create borrow denial notification for student
  createBorrowDenialNotification(studentId: string, bookTitle: string, bookId: string, reason?: string): void {
    const message = reason 
      ? `Your request to borrow "${bookTitle}" has been denied. Reason: ${reason}`
      : `Your request to borrow "${bookTitle}" has been denied by the librarian`;
      
    this.addNotification({
      type: 'borrow_denied',
      title: 'Borrow Request Denied',
      message,
      recipientType: 'student',
      recipientId: studentId,
      relatedBookId: bookId,
      relatedBookTitle: bookTitle,
      actionRequired: false
    }).subscribe();
  }

  // Create reservation fulfilled notification for student
  createReservationFulfilledNotification(studentId: string, bookTitle: string, bookId: string): void {
    this.addNotification({
      type: 'borrow_approved',
      title: 'Reservation Fulfilled',
      message: `Your reservation for "${bookTitle}" has been fulfilled by the librarian. You can now borrow the book.`,
      recipientType: 'student',
      recipientId: studentId,
      relatedBookId: bookId,
      relatedBookTitle: bookTitle,
      actionRequired: false
    }).subscribe();
  }

  // Create book return confirmation notification for student
  createBookReturnNotification(studentId: string, bookTitle: string, bookId: string): void {
    this.addNotification({
      type: 'book_returned',
      title: 'Book Successfully Returned',
      message: `You have successfully returned "${bookTitle}". Thank you for returning the book on time!`,
      recipientType: 'student',
      recipientId: studentId,
      relatedBookId: bookId,
      relatedBookTitle: bookTitle,
      actionRequired: false
    }).subscribe();
  }

  // Create reservation fulfilled notification for faculty
  createFacultyReservationFulfilledNotification(facultyId: string, bookTitle: string, bookId: string): void {
    this.addNotification({
      type: 'borrow_approved',
      title: 'Reservation Fulfilled',
      message: `Your reservation for "${bookTitle}" has been fulfilled by the librarian. You can now borrow the book.`,
      recipientType: 'faculty',
      recipientId: facultyId,
      relatedBookId: bookId,
      relatedBookTitle: bookTitle,
      actionRequired: false
    }).subscribe();
  }

  // Create book return confirmation notification for faculty
  createFacultyBookReturnNotification(facultyId: string, bookTitle: string, bookId: string): void {
    this.addNotification({
      type: 'book_returned',
      title: 'Book Successfully Returned',
      message: `You have successfully returned "${bookTitle}". Thank you for returning the book on time!`,
      recipientType: 'faculty',
      recipientId: facultyId,
      relatedBookId: bookId,
      relatedBookTitle: bookTitle,
      actionRequired: false
    }).subscribe();
  }

  // Get unread count for specific recipient
  getUnreadCountForRecipient(recipientType: 'student' | 'admin' | 'faculty', recipientId: string): Observable<number> {
    const capitalizedType = this.capitalizeFirst(recipientType);
    return new Observable(observer => {
      this.http.get<any>(`${this.apiUrl}/unread-count/${capitalizedType}/${recipientId}`).subscribe({
        next: (response) => {
          if (response.success) {
            observer.next(response.unreadCount);
          } else {
            observer.next(0);
          }
          observer.complete();
        },
        error: (error) => {
          console.error('❌ Error getting unread count:', error);
          observer.next(0);
          observer.complete();
        }
      });
    });
  }
}
