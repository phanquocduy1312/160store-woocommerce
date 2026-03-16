export interface Notification {
    _id: string;
    type: 'order' | 'review' | 'user' | 'system' | 'stock';
    title: string;
    message: string;
    referenceId?: string;
    referenceModel?: string;
    isRead: boolean;
    createdAt: string;
}

import { API_BASE_URL } from "../config.js";

export class NotificationModel {
    private baseUrl = `${API_BASE_URL}/api/notifications`;

    private getHeaders() {
        const token = localStorage.getItem('adminToken'); 
        return {
            'Content-Type': 'application/json',
            'Authorization': token ? `Bearer ${token}` : ''
        };
    }

    async getNotifications(page: number = 1, limit: number = 10): Promise<any> {
        try {
            const response = await fetch(`${this.baseUrl}?page=${page}&limit=${limit}`, {
                headers: this.getHeaders()
            });
            return await response.json();
        } catch (error) {
            console.error('Error fetching notifications:', error);
            return { success: false, notifications: [] };
        }
    }

    async markAsRead(id: string): Promise<any> {
        try {
            const response = await fetch(`${this.baseUrl}/${id}/read`, {
                method: 'PUT',
                headers: this.getHeaders()
            });
            return await response.json();
        } catch (error) {
            console.error('Error marking notification as read:', error);
            return { success: false };
        }
    }

    async markAllAsRead(): Promise<any> {
        try {
            const response = await fetch(`${this.baseUrl}/read-all`, {
                method: 'PUT',
                headers: this.getHeaders()
            });
            return await response.json();
        } catch (error) {
            console.error('Error marking all notifications as read:', error);
            return { success: false };
        }
    }
}
