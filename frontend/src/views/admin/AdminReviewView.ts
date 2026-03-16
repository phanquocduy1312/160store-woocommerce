import { Review } from "../../models/Product.js";
import { AdminBaseView } from "./AdminBaseView.js";

interface ReviewViewOptions {
    currentPage: number;
    totalPages: number;
    currentStatus: 'all' | 'active' | 'hidden';
    currentRating: number | null;
}

export class AdminReviewView extends AdminBaseView {
    renderContent(reviews: any[], options: ReviewViewOptions): string {
        const { currentPage, totalPages, currentStatus, currentRating } = options;

        const reviewRows = reviews.map(review => {
            // Safe access ensuring not null
            const userObj = review.user && typeof review.user === 'object' ? review.user : null;
            const productObj = review.product && typeof review.product === 'object' ? review.product : null;
            const orderObj = review.order && typeof review.order === 'object' ? review.order : null;

            const userName = userObj ? (userObj.name || userObj.email) : 'Người dùng ẩn';
            const productName = productObj ? productObj.name : 'Sản phẩm đã xóa';
            const orderNumber = orderObj ? `#${orderObj.orderNumber}` : '-';
            const date = new Date(review.createdAt).toLocaleDateString('vi-VN');

            // Status Logic
            const isHidden = review.status === 'hidden';
            const statusDot = isHidden ? 'bg-gray-400' : 'bg-green-500';
            const statusText = isHidden ? 'Đã ẩn' : 'Hiển thị';
            const statusClass = isHidden ? 'text-gray-500' : 'text-green-700';

            return `
                <tr class="hover:bg-gray-50 transition-colors duration-150 border-b border-gray-100 last:border-0">
                    <td class="px-4 py-4">
                        <p class="text-[15px] font-medium text-gray-900 truncate max-w-[250px]" title="${productName}">${productName}</p>
                    </td>
                    <td class="px-4 py-4 text-[14px] text-gray-700">${userName}</td>
                    <td class="px-4 py-4">
                        <div class="flex text-yellow-400 text-sm space-x-0.5">
                            ${this.renderStars(review.rating)}
                        </div>
                    </td>
                    <td class="px-4 py-4">
                        <p class="text-[14px] text-gray-600 truncate max-w-[200px] italic" title="${review.comment}">
                            "${review.comment}"
                        </p>
                    </td>
                     <td class="px-4 py-4">
                        <div class="flex items-center gap-2">
                            <span class="w-2 h-2 rounded-full ${statusDot}"></span>
                            <span class="text-[13px] font-semibold ${statusClass}">${statusText}</span>
                        </div>
                    </td>
                    <td class="px-4 py-4 text-[14px] text-gray-500">${date}</td>
                    <td class="px-4 py-4 whitespace-nowrap">
                        <div class="flex items-center gap-2">
                            <button 
                                class="toggle-status-btn px-3 py-1.5 flex items-center gap-1.5 rounded text-[13px] font-medium border ${review.status === 'active' ? 'border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100' : 'border-green-200 bg-green-50 text-green-700 hover:bg-green-100'} transition-all"
                                data-review-id="${review._id}"
                                data-current-status="${review.status}"
                                title="${review.status === 'active' ? 'Ẩn đánh giá' : 'Hiển thị đánh giá'}"
                            >
                                <i class="fas fa-eye${review.status === 'active' ? '-slash' : ''} text-xs"></i>
                                <span>${review.status === 'active' ? 'Ẩn' : 'Hiện'}</span>
                            </button>
                            <button 
                                class="delete-review-btn px-3 py-1.5 flex items-center gap-1.5 rounded text-[13px] font-medium border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 transition-all"
                                data-review-id="${review._id}"
                                title="Xóa đánh giá"
                            >
                                <i class="fas fa-trash text-xs"></i>
                                <span>Xóa</span>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');

        const emptyState = `
            <tr>
                <td colspan="7" class="px-6 py-16 text-center">
                    <div class="flex flex-col items-center gap-3">
                        <i class="fas fa-star text-4xl text-gray-300"></i>
                        <p class="text-[15px] text-gray-500">Chưa có đánh giá nào phù hợp với bộ lọc</p>
                    </div>
                </td>
            </tr>
        `;

        // Pagination
        let paginationHtml = '';
        if (totalPages > 1) {
            paginationHtml = '<div class="flex items-center gap-2">';
            for (let i = 1; i <= totalPages; i++) {
                const activeClass = i === currentPage ? 'bg-black text-white border-black' : 'bg-white text-gray-700 border-gray-300 hover:border-black hover:text-black';
                paginationHtml += `
                    <button class="page-btn w-9 h-9 flex items-center justify-center border rounded text-[14px] font-medium transition-all ${activeClass}" data-page="${i}">
                        ${i}
                    </button>
                `;
            }
            paginationHtml += '</div>';
        }

        const content = `
            <div class="px-4 py-6">
                <!-- Header -->
                <div class="mb-6">
                    <h1 class="text-2xl font-bold text-gray-900 mb-6">Quản lý đánh giá</h1>
                    
                    <div class="flex items-center justify-between gap-4">
                        <!-- Status Filter Tabs -->
                        <div class="flex gap-2 bg-white p-1.5 rounded-lg border border-gray-200 shadow-sm">
                            <button class="status-filter-btn px-5 py-2 rounded-md text-[14px] font-semibold transition-all ${currentStatus === 'all' ? 'bg-black text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'}" data-status="all">
                                Tất cả
                            </button>
                            <button class="status-filter-btn px-5 py-2 rounded-md text-[14px] font-semibold transition-all ${currentStatus === 'active' ? 'bg-black text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'}" data-status="active">
                                Hiển thị
                            </button>
                             <button class="status-filter-btn px-5 py-2 rounded-md text-[14px] font-semibold transition-all ${currentStatus === 'hidden' ? 'bg-black text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'}" data-status="hidden">
                                Đã ẩn
                            </button>
                        </div>

                        <!-- Rating Filter -->
                        <div class="flex items-center gap-3">
                            <span class="text-[13px] font-semibold text-gray-500">Lọc theo sao:</span>
                            <div class="flex gap-2">
                                <button class="rating-filter-btn px-4 py-2 border rounded-md text-[14px] font-medium transition-all ${currentRating === null ? 'bg-black text-white border-black' : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'}" data-rating="">
                                    Tất cả
                                </button>
                                ${[5, 4, 3, 2, 1].map(rating => `
                                    <button class="rating-filter-btn px-4 py-2 border rounded-md text-[14px] font-medium transition-all ${currentRating === rating ? 'bg-black text-white border-black' : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'}" data-rating="${rating}">
                                        ${rating} <span class="text-yellow-400 ml-1">★</span>
                                    </button>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Table -->
                <div class="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
                    <table class="w-full divide-y divide-gray-200">
                        <thead class="bg-gray-50">
                            <tr>
                                <th class="px-4 py-4 text-left text-[13px] font-bold text-gray-700 uppercase tracking-wide">Sản phẩm</th>
                                <th class="px-4 py-4 text-left text-[13px] font-bold text-gray-700 uppercase tracking-wide">Người dùng</th>
                                <th class="px-4 py-4 text-left text-[13px] font-bold text-gray-700 uppercase tracking-wide">Đánh giá</th>
                                <th class="px-4 py-4 text-left text-[13px] font-bold text-gray-700 uppercase tracking-wide">Nhận xét</th>
                                <th class="px-4 py-4 text-left text-[13px] font-bold text-gray-700 uppercase tracking-wide">Trạng thái</th>
                                <th class="px-4 py-4 text-left text-[13px] font-bold text-gray-700 uppercase tracking-wide">Ngày tạo</th>
                                <th class="px-4 py-4 text-left text-[13px] font-bold text-gray-700 uppercase tracking-wide">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody class="bg-white divide-y divide-gray-100">
                            ${reviews.length > 0 ? reviewRows : emptyState}
                        </tbody>
                    </table>
                     ${totalPages > 1 ? `
                        <div class="px-6 py-4 border-t border-gray-200 flex justify-center bg-gray-50">
                            ${paginationHtml}
                        </div>
                    ` : ''}
                </div>
            </div>
        `;

        return this.render(content, 'reviews');
    }

    bindReviewEvents(controller: any): void {
        // Status filter buttons
        document.querySelectorAll('.status-filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const status = (e.currentTarget as HTMLElement).dataset.status as 'all' | 'active' | 'hidden';
                controller.handleStatusFilter(status);
            });
        });

        // Rating filter buttons
        document.querySelectorAll('.rating-filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const ratingStr = (e.currentTarget as HTMLElement).dataset.rating;
                const rating = ratingStr ? parseInt(ratingStr) : null;
                controller.handleRatingFilter(rating);
            });
        });

        // Pagination buttons
        document.querySelectorAll('.page-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const page = parseInt((e.currentTarget as HTMLElement).dataset.page || '1');
                controller.handlePageChange(page);
            });
        });

        // Toggle status buttons
        document.querySelectorAll('.toggle-status-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const target = e.currentTarget as HTMLElement;
                const reviewId = target.dataset.reviewId!;
                const currentStatus = target.dataset.currentStatus as 'active' | 'hidden';
                controller.handleToggleStatus(reviewId, currentStatus);
            });
        });

        // Delete buttons
        document.querySelectorAll('.delete-review-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const reviewId = (e.currentTarget as HTMLElement).dataset.reviewId!;
                controller.handleDelete(reviewId);
            });
        });
    }

    private renderStars(rating: number): string {
        let stars = '';
        for (let i = 1; i <= 5; i++) {
            if (i <= rating) {
                stars += '<i class="fas fa-star"></i>';
            } else if (i - 0.5 <= rating) {
                stars += '<i class="fas fa-star-half-alt"></i>';
            } else {
                stars += '<i class="far fa-star text-gray-300"></i>';
            }
        }
        return stars;
    }
}
