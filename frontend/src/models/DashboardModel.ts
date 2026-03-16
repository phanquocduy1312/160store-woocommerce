export interface DashboardStats {
    summary: {
        totalRevenue: number;
        revenueGrowth: number;
        totalOrders: number;
        orderGrowth: number;
        totalCustomers: number;
        customerGrowth: number;
        totalProducts: number;
    };
    revenueChart: number[];
    categoryChart: {
        labels: string[];
        data: number[];
    };
    recentOrders: any[];
    topProducts: any[];
}

interface DashboardResponse {
    success: boolean;
    data?: DashboardStats;
    message?: string;
}

import { API_BASE_URL } from "../config.js";

export class DashboardModel {
    private baseUrl = `${API_BASE_URL}/api/order`;

    private getHeaders(): HeadersInit {
        const token = localStorage.getItem('adminToken'); 
        return {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        };
    }

    async getDashboardStats(): Promise<DashboardResponse> {
        try {
            const response = await fetch(`${this.baseUrl}/dashboard-stats`, {
                headers: this.getHeaders()
            });

            const result = await response.json();
            return result;
        } catch (error) {
            console.error('Error fetching dashboard stats:', error);
            return {
                success: false,
                message: 'Không thể tải dữ liệu dashboard'
            };
        }
    }

    async getRevenueChartData(period: 'day' | 'week' | 'month' | 'year'): Promise<any> {
        try {
            const response = await fetch(`${this.baseUrl}/revenue-chart?period=${period}`, {
                headers: this.getHeaders()
            });
            return await response.json();
        } catch (error) {
            console.error('Error fetching revenue chart:', error);
            return { success: false, message: 'Lỗi tải biểu đồ' };
        }
    }
}
