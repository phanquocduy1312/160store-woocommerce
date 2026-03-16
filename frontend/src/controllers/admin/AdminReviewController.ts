import { ReviewModel } from "../../models/ReviewModel.js";
import { AdminReviewView } from "../../views/admin/AdminReviewView.js";

export class AdminReviewController {
    private reviewModel: ReviewModel;
    private view: AdminReviewView;
    private currentPage: number = 1;
    private currentStatus: 'all' | 'active' | 'hidden' = 'all';
    private currentRating: number | null = null;

    constructor() {
        this.reviewModel = new ReviewModel();
        this.view = new AdminReviewView();
    }

    async init(): Promise<void> {
        await this.loadReviews();
    }

    async loadReviews(): Promise<void> {
        const status = this.currentStatus === 'all' ? undefined : this.currentStatus;
        const rating = this.currentRating || undefined;

        console.log('Loading reviews with filters:', { page: this.currentPage, status, rating });

        const result = await this.reviewModel.getAllReviews(
            this.currentPage,
            20,
            status,
            rating
        );

        console.log('API Response:', result);

        if (result.success && result.data) {
            console.log('Reviews loaded:', result.data.length, 'items');
            this.render(result.data, result.totalPages || 1);
            this.bindEvents();
        } else {
            console.error('Failed to load reviews:', result.message);
            console.error('Full result:', result);
            this.render([], 1);
        }
    }

    render(reviews: any[], totalPages: number): void {
        const app = document.getElementById('app');
        if (app) {
            app.innerHTML = this.view.renderContent(reviews, {
                currentPage: this.currentPage,
                totalPages,
                currentStatus: this.currentStatus,
                currentRating: this.currentRating
            });
        }
    }

    bindEvents(): void {
        this.view.bindEvents(); // Bind base events (sidebar, logout, etc.)
        this.view.bindReviewEvents(this); // Bind review-specific events
    }

    // Public methods called by view
    async handleStatusFilter(status: 'all' | 'active' | 'hidden'): Promise<void> {
        this.currentStatus = status;
        this.currentPage = 1;
        await this.loadReviews();
    }

    async handleRatingFilter(rating: number | null): Promise<void> {
        this.currentRating = rating;
        this.currentPage = 1;
        await this.loadReviews();
    }

    async handlePageChange(page: number): Promise<void> {
        this.currentPage = page;
        await this.loadReviews();
    }

    async handleToggleStatus(reviewId: string, currentStatus: 'active' | 'hidden'): Promise<void> {
        const newStatus = currentStatus === 'active' ? 'hidden' : 'active';
        const result = await this.reviewModel.updateReviewStatus(reviewId, newStatus);

        if (result.success) {
            await this.loadReviews(); // Reload to show updated status
            (window as any).Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'success',
                title: 'Đã cập nhật trạng thái',
                showConfirmButton: false,
                timer: 2000
            });
        } else {
            (window as any).Swal.fire({
                icon: 'error',
                title: 'Lỗi',
                text: result.message || 'Không thể cập nhật trạng thái'
            });
        }
    }

    async handleDelete(reviewId: string): Promise<void> {
        const confirm = await (window as any).Swal.fire({
            title: 'Xác nhận xóa',
            text: 'Bạn có chắc chắn muốn xóa đánh giá này?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Xóa',
            cancelButtonText: 'Hủy'
        });

        if (confirm.isConfirmed) {
            const result = await this.reviewModel.deleteReview(reviewId);

            if (result.success) {
                await this.loadReviews(); // Reload list
                (window as any).Swal.fire({
                    toast: true,
                    position: 'top-end',
                    icon: 'success',
                    title: 'Đã xóa đánh giá',
                    showConfirmButton: false,
                    timer: 2000
                });
            } else {
                (window as any).Swal.fire({
                    icon: 'error',
                    title: 'Lỗi',
                    text: result.message || 'Không thể xóa đánh giá'
                });
            }
        }
    }
}
