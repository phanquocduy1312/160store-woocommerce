export interface User {
    _id: string;
    name: string;
    email: string;
    phone?: string;
    avatar?: string;
    isActive: boolean;
    role: 'user' | 'admin';
    createdAt: string;
    updatedAt: string;
}

export interface UserResponse {
    success: boolean;
    message?: string;
    data?: User[];
    count?: number;
    totalPages?: number;
    currentPage?: number;
}

import { API_BASE_URL } from "../config.js";

export class UserModel {
    private baseUrl = `${API_BASE_URL}/api/user`;

    private getHeaders(): HeadersInit {
        const token = localStorage.getItem('adminToken') || localStorage.getItem('token');
        return {
            'Content-Type': 'application/json',
            'Authorization': token ? `Bearer ${token}` : ''
        };
    }
    async getProfile(): Promise<UserResponse> {
        try {
            const response = await fetch(`${this.baseUrl}/profile`, {
                headers: this.getHeaders()
            });
            const result = await response.json();
            return result;
        } catch (error) {
            console.error('Error fetching profile:', error);
            return {
                success: false,
                message: 'Không thể tải thông tin cá nhân'
            };
        }
    }

    async getAllUsers(
        page: number = 1,
        limit: number = 20,
        search?: string,
        role?: 'user' | 'admin',
        status?: 'active' | 'inactive'
    ): Promise<UserResponse> {
        try {
            let url = `${this.baseUrl}?page=${page}&limit=${limit}`;
            if (search) {
                url += `&search=${encodeURIComponent(search)}`;
            }
            if (role) {
                url += `&role=${role}`;
            }
            if (status) {
                url += `&status=${status}`;
            }

            const response = await fetch(url, {
                headers: this.getHeaders()
            });

            const result = await response.json();
            return result;
        } catch (error) {
            console.error('Error fetching users:', error);
            return {
                success: false,
                message: 'Không thể tải danh sách người dùng'
            };
        }
    }
    async getUserById(id: string): Promise<UserResponse> {
        try {
            const response = await fetch(`${this.baseUrl}/${id}`, {
                headers: this.getHeaders()
            });

            const result = await response.json();
            return result;
        } catch (error) {
            console.error('Error fetching user:', error);
            return {
                success: false,
                message: 'Không thể tải thông tin người dùng'
            };
        }
    }
    async updateUserStatus(id: string, isActive: boolean): Promise<UserResponse> {
        try {
            const response = await fetch(`${this.baseUrl}/${id}/status`, {
                method: 'PUT',
                headers: this.getHeaders(),
                body: JSON.stringify({ isActive })
            });

            const result = await response.json();
            return result;
        } catch (error) {
            console.error('Error updating user status:', error);
            return {
                success: false,
                message: 'Không thể cập nhật trạng thái người dùng'
            };
        }
    }

    // Update user role (Admin only)
    async updateUserRole(id: string, role: 'user' | 'admin'): Promise<UserResponse> {
        try {
            const response = await fetch(`${this.baseUrl}/${id}/role`, {
                method: 'PUT',
                headers: this.getHeaders(),
                body: JSON.stringify({ role })
            });

            const result = await response.json();
            return result;
        } catch (error) {
            console.error('Error updating user role:', error);
            return {
                success: false,
                message: 'Không thể cập nhật vai trò người dùng'
            };
        }
    }

    // Delete user (Admin only)
    async deleteUser(id: string): Promise<UserResponse> {
        try {
            const response = await fetch(`${this.baseUrl}/${id}`, {
                method: 'DELETE',
                headers: this.getHeaders()
            });

            const result = await response.json();
            return result;
        } catch (error) {
            console.error('Error deleting user:', error);
            return {
                success: false,
                message: 'Không thể xóa người dùng'
            };
        }
    }
}
