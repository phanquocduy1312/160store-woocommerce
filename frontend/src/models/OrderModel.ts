import { API_BASE_URL } from "../config.js";

export interface Order {
    _id: string;
    orderNumber: string;
    user?: {
        _id: string;
        name: string;
        email: string;
        phone: string;
    };
    customerInfo: {
        name: string;
        email: string;
        phone: string;
    };
    items: Array<{
        product: { _id: string; name: string };
        productName: string;
        variant: { color: string; image: string };
        size: string;
        quantity: number;
        price: number;
        salePrice: number;
    }>;
    shippingAddress: {
        address: string;
        city: string;
        district: string;
        ward: string;
        phone: string;
        recipientName: string;
    };
    shippingMethod: string;
    shippingFee: number;
    paymentMethod: string;
    total: number;
    subtotal: number;
    discount: number;
    orderStatus: 'pending' | 'confirmed' | 'processing' | 'shipping' | 'delivered' | 'cancelled';
    note: string;
    createdAt: string;
}

export class OrderModel {
    async getAllOrders(page: number = 1, limit: number = 20, status: string = ''): Promise<{ data: Order[], totalPages: number, count: number }> {
        try {
            let url = `${API_BASE_URL}/api/order/?page=${page}&limit=${limit}`;
            if (status) {
                url += `&status=${status}`;
            }

            console.log('Fetching orders with URL:', url);


            const token = localStorage.getItem('adminToken');

            const headers: Record<string, string> = {
                'Content-Type': 'application/json'
            };
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }

            const response = await fetch(url, { headers });

            if (!response.ok) {
                // Try to debug
                const text = await response.text();
                console.error("Order fetch failed: ", response.status, text);
                return { data: [], totalPages: 0, count: 0 };
            }

            const result = await response.json();

            if (result.success) {
                return {
                    data: result.data,
                    totalPages: result.totalPages || 1,
                    count: result.count || 0
                };
            }
            return { data: [], totalPages: 0, count: 0 };
        } catch (error) {
            console.error("Error fetching orders:", error);
            return { data: [], totalPages: 0, count: 0 };
        }
    }

    async updateOrderStatus(id: string, status: string): Promise<{ success: boolean, message?: string }> {
        try {
            const token = localStorage.getItem('adminToken')
            const headers: Record<string, string> = {
                'Content-Type': 'application/json'
            };
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }

            let response;
            if (status === 'cancelled') {
                response = await fetch(`${API_BASE_URL}/api/order/${id}/cancel`, {
                    method: 'PUT',
                    headers: headers
                });
            } else {
                response = await fetch(`${API_BASE_URL}/api/order/${id}/status`, {
                    method: 'PUT',
                    headers: headers,
                    body: JSON.stringify({ status })
                });
            }

            if (response.status === 401) {
                console.error("Unauthorized: Please log in again.");
                return { success: false, message: 'Hết phiên đăng nhập. Vui lòng đăng nhập lại.' };
            }

            const result = await response.json();
            return { success: result.success, message: result.message };

        } catch (error) {
            console.error("Error updating order status:", error);
            return { success: false, message: 'Lỗi kết nối server' };
        }
    }

    async getStatistics(): Promise<any> {
        try {
            const token = localStorage.getItem('adminToken');
            const headers: any = { 'Content-Type': 'application/json' };
            if (token) headers['Authorization'] = `Bearer ${token}`;

            const response = await fetch(`${API_BASE_URL}/api/order/statistics`, { headers });
            const result = await response.json();
            if (result.success) return result.data;
            return null;
        } catch (error) {
            console.error("Error fetching stats:", error);
            return null;
        }
    }
}
