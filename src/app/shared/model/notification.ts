import { User } from './user';

export interface Notification {
    notificationId: number;
    type: string;
    message: string;
    status: 'UNREAD' | 'READ';
    createdDate: string; // LocalDateTime usually comes as ISO string
    entityType: 'PLAN' | 'INITIATIVE' | 'MILESTONE' | 'SYSTEM';
    entityId: number;
    user: User;
}
