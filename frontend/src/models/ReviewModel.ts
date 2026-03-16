import { Review, ReviewStats } from "./Product.js";

interface ReviewResponse {
    success: boolean;
    message?: string;
    data?: Review[];
    count?: number;
    totalPages?: number;
    currentPage?: number;
    stats?: ReviewStats;
}

interface CanReviewResponse {
    success: boolean;
    canReview: boolean;
    message: string;
    reviewId?: string;
}

import { API_BASE_URL } from "../config.js";

export class ReviewModel {
    private baseUrl = `${API_BASE_URL}/api/review`;

    private getAuthToken(): string | null {
        return localStorage.getItem('adminToken') || localStorage.getItem('token');
    }
    private getHeaders(): HeadersInit {
        const token = this.getAuthToken();
        const headers: HeadersInit = {
            'Content-Type': 'application/json'
        };
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        return headers;
    }

    async getProductReviews(
        productId: string,
        page: number = 1,
        limit: number = 10,
        rating?: number
    ): Promise<ReviewResponse> {
        try {
            let url = `${this.baseUrl}/product/${productId}?page=${page}&limit=${limit}`;
            if (rating) {
                url += `&rating=${rating}`;
            }

            const response = await fetch(url);
            const result = await response.json();
            return result;
        } catch (error) {
            console.error('Error fetching product reviews:', error);
            return {
                success: false,
                message: 'Không thể tải đánh giá'
            };
        }
    }

    async createReview(
        productId: string,
        rating: number,
        comment: string,
        orderId?: string
    ): Promise<ReviewResponse> {
        try {
            const body: any = {
                product: productId,
                rating,
                comment
            };

            // Only include order if provided
            if (orderId) {
                body.order = orderId;
            }

            const response = await fetch(this.baseUrl, {
                method: 'POST',
                headers: this.getHeaders(),
                body: JSON.stringify(body)
            });

            const result = await response.json();
            return result;
        } catch (error) {
            console.error('Error creating review:', error);
            return {
                success: false,
                message: 'Không thể tạo đánh giá'
            };
        }
    }

    // Update an existing review
    async updateReview(
        reviewId: string,
        rating: number,
        comment: string
    ): Promise<ReviewResponse> {
        try {
            const response = await fetch(`${this.baseUrl}/${reviewId}`, {
                method: 'PUT',
                headers: this.getHeaders(),
                body: JSON.stringify({ rating, comment })
            });

            const result = await response.json();
            return result;
        } catch (error) {
            console.error('Error updating review:', error);
            return {
                success: false,
                message: 'Không thể cập nhật đánh giá'
            };
        }
    }

    // Delete a review
    async deleteReview(reviewId: string): Promise<{ success: boolean; message?: string }> {
        try {
            const response = await fetch(`${this.baseUrl}/${reviewId}`, {
                method: 'DELETE',
                headers: this.getHeaders()
            });

            const result = await response.json();
            return result;
        } catch (error) {
            console.error('Error deleting review:', error);
            return {
                success: false,
                message: 'Không thể xóa đánh giá'
            };
        }
    }

    // Check if user can review a product
    async checkCanReview(productId: string, orderId: string): Promise<CanReviewResponse> {
        try {
            const response = await fetch(
                `${this.baseUrl}/check/${productId}/${orderId}`,
                {
                    headers: this.getHeaders()
                }
            );

            const result = await response.json();
            return result;
        } catch (error) {
            console.error('Error checking review eligibility:', error);
            return {
                success: false,
                canReview: false,
                message: 'Không thể kiểm tra quyền đánh giá'
            };
        }
    }

    // Get all reviews (Admin only)
    async getAllReviews(
        page: number = 1,
        limit: number = 20,
        status?: 'active' | 'hidden',
        rating?: number
    ): Promise<ReviewResponse> {
        try {
            let url = `${this.baseUrl}?page=${page}&limit=${limit}`;
            if (status) {
                url += `&status=${status}`;
            }
            if (rating) {
                url += `&rating=${rating}`;
            }

            console.log('Fetching reviews from:', url);
            console.log('Headers:', this.getHeaders());

            const response = await fetch(url, {
                headers: this.getHeaders()
            });

            console.log('Response status:', response.status);

            const result = await response.json();
            console.log('Parsed result:', result);

            return result;
        } catch (error) {
            console.error('Error fetching all reviews:', error);
            return {
                success: false,
                message: 'Không thể tải danh sách đánh giá'
            };
        }
    }

    // Update review status (Admin only)
    async updateReviewStatus(
        reviewId: string,
        status: 'active' | 'hidden'
    ): Promise<{ success: boolean; message?: string }> {
        try {
            const response = await fetch(`${this.baseUrl}/${reviewId}/status`, {
                method: 'PUT',
                headers: this.getHeaders(),
                body: JSON.stringify({ status })
            });

            const result = await response.json();
            return result;
        } catch (error) {
            console.error('Error updating review status:', error);
            return {
                success: false,
                message: 'Không thể cập nhật trạng thái đánh giá'
            };
        }
    }
}
