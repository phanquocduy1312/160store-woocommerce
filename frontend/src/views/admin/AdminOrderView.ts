import { Order } from "../../models/OrderModel.js";

export class AdminOrderView {
    render(orders: Order[], totalPages: number, currentPage: number, statusCounts?: any, currentFilter?: string): string {
        const statusConfig: Record<string, { label: string; color: string; icon: string }> = {
            'pending': { label: 'Chờ xác nhận', color: 'bg-amber-50 text-amber-700 border-amber-200', icon: 'fa-clock' },
            'confirmed': { label: 'Đã xác nhận', color: 'bg-blue-50 text-blue-700 border-blue-200', icon: 'fa-check-circle' },
            'processing': { label: 'Đang xử lý', color: 'bg-purple-50 text-purple-700 border-purple-200', icon: 'fa-cog' },
            'shipping': { label: 'Đang giao', color: 'bg-indigo-50 text-indigo-700 border-indigo-200', icon: 'fa-shipping-fast' },
            'delivered': { label: 'Đã giao', color: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: 'fa-check-double' },
            'cancelled': { label: 'Đã hủy', color: 'bg-red-50 text-red-700 border-red-200', icon: 'fa-times-circle' }
        };

        const rows = orders.map(order => {
            const config = statusConfig[order.orderStatus] || statusConfig['pending'];
            
            return `
            <tr class="hover:bg-blue-50/40 transition-all group border-b border-gray-100">
                <td class="px-8 py-5">
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                            <i class="fas fa-receipt text-blue-600"></i>
                        </div>
                        <div>
                            <div class="font-semibold text-gray-900" style="font-size: 16px;">#${order.orderNumber}</div>
                            <div class="text-gray-500 text-sm">${new Date(order.createdAt).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</div>
                        </div>
                    </div>
                </td>
                <td class="px-8 py-5">
                    <div class="font-medium text-gray-900" style="font-size: 16px;">${order.customerInfo.name}</div>
                    <div class="text-gray-500 text-sm flex items-center gap-1.5 mt-1">
                        <i class="fas fa-phone text-xs"></i>
                        ${order.customerInfo.phone}
                    </div>
                </td>
                <td class="px-8 py-5">
                    <div class="font-semibold text-gray-900" style="font-size: 17px;">${new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(order.total)}</div>
                    <div class="text-gray-500 text-sm">${order.items.length} sản phẩm</div>
                </td>
                <td class="px-8 py-5">
                    ${this.renderStatusSelect(order)}
                </td>
                <td class="px-8 py-5 text-right">
                    <div class="flex items-center justify-end gap-2">
                        <button class="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all" onclick="viewOrderDetails('${order._id}')" title="Xem chi tiết">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all" onclick="printOrderInvoice('${order._id}')" title="In hóa đơn">
                            <i class="fas fa-print"></i>
                        </button>
                    </div>
                </td>
            </tr>
            `;
        }).join('');

        // Use provided statusCounts or calculate from current page (fallback)
        const counts = statusCounts || {
            pending: orders.filter(o => o.orderStatus === 'pending').length,
            confirmed: orders.filter(o => o.orderStatus === 'confirmed').length,
            processing: orders.filter(o => o.orderStatus === 'processing').length,
            shipping: orders.filter(o => o.orderStatus === 'shipping').length,
            delivered: orders.filter(o => o.orderStatus === 'delivered').length,
            cancelled: orders.filter(o => o.orderStatus === 'cancelled').length
        };

        return `
            <div class="p-8 space-y-6">
                <!-- Header -->
                <div class="flex items-center justify-between mb-2">
                    <div>
                        <h1 class="text-gray-900 font-semibold mb-2" style="font-size: 28px;">Quản lý đơn hàng</h1>
                        <p class="text-gray-500" style="font-size: 16px;">Theo dõi và xử lý đơn hàng của khách hàng</p>
                    </div>
                    <div class="flex items-center gap-3">
                        <button id="filterOrdersBtn" class="h-12 px-5 bg-white text-gray-700 font-medium border-2 border-gray-200 rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all flex items-center gap-2.5" style="font-size: 15px;">
                            <i class="fas fa-filter"></i>
                            Lọc đơn hàng
                        </button>
                        <button class="h-12 px-5 bg-emerald-600 text-white font-medium rounded-xl hover:bg-emerald-700 shadow-sm hover:shadow-md transition-all flex items-center gap-2.5" style="font-size: 15px;">
                            <i class="fas fa-file-excel"></i>
                            Xuất Excel
                        </button>
                    </div>
                </div>

                <!-- Stats Cards -->
                <div class="grid grid-cols-6 gap-4">
                    <div 
                        data-status-filter="pending" 
                        class="bg-white rounded-2xl border-2 p-5 transition-all cursor-pointer ${currentFilter === 'pending' ? 'border-amber-500 shadow-lg ring-2 ring-amber-200' : 'border-gray-200 hover:shadow-md hover:border-amber-300'}"
                    >
                        <div class="flex items-center justify-between mb-3">
                            <div class="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
                                <i class="fas fa-clock text-amber-600 text-xl"></i>
                            </div>
                            <span class="text-3xl font-bold text-gray-900">${counts.pending}</span>
                        </div>
                        <div class="text-gray-600 font-medium" style="font-size: 14px;">Chờ xác nhận</div>
                    </div>

                    <div 
                        data-status-filter="confirmed" 
                        class="bg-white rounded-2xl border-2 p-5 transition-all cursor-pointer ${currentFilter === 'confirmed' ? 'border-blue-500 shadow-lg ring-2 ring-blue-200' : 'border-gray-200 hover:shadow-md hover:border-blue-300'}"
                    >
                        <div class="flex items-center justify-between mb-3">
                            <div class="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                                <i class="fas fa-check-circle text-blue-600 text-xl"></i>
                            </div>
                            <span class="text-3xl font-bold text-gray-900">${counts.confirmed}</span>
                        </div>
                        <div class="text-gray-600 font-medium" style="font-size: 14px;">Đã xác nhận</div>
                    </div>

                    <div 
                        data-status-filter="processing" 
                        class="bg-white rounded-2xl border-2 p-5 transition-all cursor-pointer ${currentFilter === 'processing' ? 'border-purple-500 shadow-lg ring-2 ring-purple-200' : 'border-gray-200 hover:shadow-md hover:border-purple-300'}"
                    >
                        <div class="flex items-center justify-between mb-3">
                            <div class="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                                <i class="fas fa-cog text-purple-600 text-xl"></i>
                            </div>
                            <span class="text-3xl font-bold text-gray-900">${counts.processing}</span>
                        </div>
                        <div class="text-gray-600 font-medium" style="font-size: 14px;">Đang xử lý</div>
                    </div>

                    <div 
                        data-status-filter="shipping" 
                        class="bg-white rounded-2xl border-2 p-5 transition-all cursor-pointer ${currentFilter === 'shipping' ? 'border-indigo-500 shadow-lg ring-2 ring-indigo-200' : 'border-gray-200 hover:shadow-md hover:border-indigo-300'}"
                    >
                        <div class="flex items-center justify-between mb-3">
                            <div class="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center">
                                <i class="fas fa-shipping-fast text-indigo-600 text-xl"></i>
                            </div>
                            <span class="text-3xl font-bold text-gray-900">${counts.shipping}</span>
                        </div>
                        <div class="text-gray-600 font-medium" style="font-size: 14px;">Đang giao</div>
                    </div>

                    <div 
                        data-status-filter="delivered" 
                        class="bg-white rounded-2xl border-2 p-5 transition-all cursor-pointer ${currentFilter === 'delivered' ? 'border-emerald-500 shadow-lg ring-2 ring-emerald-200' : 'border-gray-200 hover:shadow-md hover:border-emerald-300'}"
                    >
                        <div class="flex items-center justify-between mb-3">
                            <div class="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center">
                                <i class="fas fa-check-double text-emerald-600 text-xl"></i>
                            </div>
                            <span class="text-3xl font-bold text-gray-900">${counts.delivered}</span>
                        </div>
                        <div class="text-gray-600 font-medium" style="font-size: 14px;">Đã giao</div>
                    </div>

                    <div 
                        data-status-filter="cancelled" 
                        class="bg-white rounded-2xl border-2 p-5 transition-all cursor-pointer ${currentFilter === 'cancelled' ? 'border-red-500 shadow-lg ring-2 ring-red-200' : 'border-gray-200 hover:shadow-md hover:border-red-300'}"
                    >
                        <div class="flex items-center justify-between mb-3">
                            <div class="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
                                <i class="fas fa-times-circle text-red-600 text-xl"></i>
                            </div>
                            <span class="text-3xl font-bold text-gray-900">${counts.cancelled}</span>
                        </div>
                        <div class="text-gray-600 font-medium" style="font-size: 14px;">Đã hủy</div>
                    </div>
                </div>

                <!-- Search -->
                <div class="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
                    <div class="flex items-center gap-3">
                        <div class="flex-1 relative">
                            <i class="fas fa-search absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 text-base"></i>
                            <input 
                                type="text" 
                                id="orderSearch"
                                placeholder="Tìm kiếm theo mã đơn, tên khách hàng, số điện thoại..." 
                                class="w-full h-14 pl-14 pr-5 bg-gray-50 border-2 border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-all"
                                style="font-size: 16px;"
                            >
                        </div>
                        <div class="flex items-center gap-2">
                            <label class="text-gray-600 font-medium" style="font-size: 15px;">Hiển thị:</label>
                            <select id="itemsPerPage" class="h-14 px-4 bg-gray-50 border-2 border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 cursor-pointer" style="font-size: 15px;">
                                <option value="10" selected>10</option>
                                <option value="20">20</option>
                                <option value="50">50</option>
                                <option value="100">100</option>
                            </select>
                        </div>
                    </div>
                </div>

                <!-- Table -->
                <div class="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                    <table class="w-full">
                        <thead class="bg-gray-50 border-b-2 border-gray-200">
                            <tr>
                                <th class="px-8 py-5 text-left font-semibold text-gray-700 uppercase tracking-wider" style="font-size: 13px;">Mã đơn hàng</th>
                                <th class="px-8 py-5 text-left font-semibold text-gray-700 uppercase tracking-wider" style="font-size: 13px;">Khách hàng</th>
                                <th class="px-8 py-5 text-left font-semibold text-gray-700 uppercase tracking-wider" style="font-size: 13px;">Tổng tiền</th>
                                <th class="px-8 py-5 text-left font-semibold text-gray-700 uppercase tracking-wider" style="font-size: 13px;">Trạng thái</th>
                                <th class="px-8 py-5 text-right font-semibold text-gray-700 uppercase tracking-wider w-36" style="font-size: 13px;">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${orders.length > 0 ? rows : `
                                <tr>
                                    <td colspan="5" class="px-8 py-20 text-center">
                                        <div class="flex flex-col items-center">
                                            <div class="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl flex items-center justify-center mb-5 shadow-inner">
                                                <i class="fas fa-shopping-cart text-4xl text-gray-400"></i>
                                            </div>
                                            <h3 class="font-semibold text-gray-900 mb-2" style="font-size: 19px;">Chưa có đơn hàng nào</h3>
                                            <p class="text-gray-500" style="font-size: 16px;">Đơn hàng từ khách hàng sẽ hiển thị ở đây</p>
                                        </div>
                                    </td>
                                </tr>
                            `}
                        </tbody>
                    </table>
                    
                    ${totalPages > 1 ? this.renderPagination(totalPages, currentPage) : ''}
                </div>
                
                <!-- Order Detail Modal -->
                <div id="orderDetailModal" class="fixed inset-0 z-[100] hidden">
                    <div class="absolute inset-0 bg-gray-900/70 backdrop-blur-sm" id="closeDetailOverlay"></div>
                    <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl">
                        <div id="orderDetailContent">
                            <div class="p-12 text-center text-gray-500">
                                <i class="fas fa-spinner fa-spin text-3xl"></i>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    private renderPagination(totalPages: number, currentPage: number): string {
        // Generate page numbers to show
        const pages: (number | string)[] = [];
        const maxVisible = 5; // Show max 5 page numbers
        
        if (totalPages <= maxVisible) {
            // Show all pages
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i);
            }
        } else {
            // Show first, last, current and nearby pages
            if (currentPage <= 3) {
                for (let i = 1; i <= 4; i++) pages.push(i);
                pages.push('...');
                pages.push(totalPages);
            } else if (currentPage >= totalPages - 2) {
                pages.push(1);
                pages.push('...');
                for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
            } else {
                pages.push(1);
                pages.push('...');
                pages.push(currentPage - 1);
                pages.push(currentPage);
                pages.push(currentPage + 1);
                pages.push('...');
                pages.push(totalPages);
            }
        }
        
        const pageButtons = pages.map(page => {
            if (page === '...') {
                return `<span class="w-11 h-11 flex items-center justify-center text-gray-400">...</span>`;
            }
            const isActive = page === currentPage;
            return `
                <button 
                    class="w-11 h-11 flex items-center justify-center rounded-xl transition-all border-2 ${
                        isActive 
                            ? 'bg-blue-600 text-white border-blue-600 font-semibold' 
                            : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50 border-gray-200 hover:border-blue-300'
                    }"
                    onclick="changeOrderPage(${page})"
                    ${isActive ? 'disabled' : ''}
                >
                    ${page}
                </button>
            `;
        }).join('');
        
        return `
            <div class="px-8 py-5 border-t-2 border-gray-100 bg-gray-50/50 flex items-center justify-between">
                <div class="text-gray-600" style="font-size: 16px;">
                    Trang <span class="font-semibold text-gray-900">${currentPage}</span> / <span class="font-semibold text-gray-900">${totalPages}</span>
                </div>
                <div class="flex items-center gap-2">
                    <button 
                        ${currentPage === 1 ? 'disabled' : ''} 
                        class="w-11 h-11 flex items-center justify-center text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all border-2 border-gray-200 hover:border-blue-300 disabled:opacity-40 disabled:cursor-not-allowed" 
                        onclick="changeOrderPage(${currentPage - 1})"
                    >
                        <i class="fas fa-chevron-left"></i>
                    </button>
                    ${pageButtons}
                    <button 
                        ${currentPage === totalPages ? 'disabled' : ''} 
                        class="w-11 h-11 flex items-center justify-center text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all border-2 border-gray-200 hover:border-blue-300 disabled:opacity-40 disabled:cursor-not-allowed" 
                        onclick="changeOrderPage(${currentPage + 1})"
                    >
                        <i class="fas fa-chevron-right"></i>
                    </button>
                </div>
            </div>
        `;
    }

    private renderStatusSelect(order: Order): string {
        const current = order.orderStatus;
        
        const statusOptions: Record<string, { label: string; color: string; bgColor: string; icon: string }> = {
            'pending': { label: 'Chờ xác nhận', color: 'text-amber-700', bgColor: 'bg-amber-50', icon: 'fa-clock' },
            'confirmed': { label: 'Đã xác nhận', color: 'text-blue-700', bgColor: 'bg-blue-50', icon: 'fa-check-circle' },
            'processing': { label: 'Đang xử lý', color: 'text-purple-700', bgColor: 'bg-purple-50', icon: 'fa-cog' },
            'shipping': { label: 'Đang giao', color: 'text-indigo-700', bgColor: 'bg-indigo-50', icon: 'fa-shipping-fast' },
            'delivered': { label: 'Đã giao', color: 'text-emerald-700', bgColor: 'bg-emerald-50', icon: 'fa-check-double' },
            'cancelled': { label: 'Đã hủy', color: 'text-red-700', bgColor: 'bg-red-50', icon: 'fa-times-circle' }
        };

        // Define allowed transitions
        const transitions: Record<string, string[]> = {
            'pending': ['pending', 'confirmed', 'cancelled'],
            'confirmed': ['confirmed', 'processing', 'cancelled'],
            'processing': ['processing', 'shipping', 'cancelled'],
            'shipping': ['shipping', 'delivered'],
            'delivered': ['delivered'],
            'cancelled': ['cancelled']
        };

        const allowedStatuses = transitions[current] || [current];
        const currentConfig = statusOptions[current];

        if (current === 'delivered' || current === 'cancelled') {
            return `
                <span class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold border-2 ${currentConfig.bgColor} ${currentConfig.color} border-${current === 'delivered' ? 'emerald' : 'red'}-200" style="font-size: 14px;">
                    <i class="fas ${currentConfig.icon}"></i>
                    ${currentConfig.label}
                </span>
            `;
        }

        // Generate unique ID for this select
        const selectId = `status-select-${order._id}`;
        
        return `
            <div class="relative inline-block">
                <select 
                    id="${selectId}"
                    onchange="updateOrderStatus('${order._id}', this.value)" 
                    class="appearance-none h-10 pl-3 pr-9 ${currentConfig.bgColor} ${currentConfig.color} border-2 border-gray-200 rounded-xl font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 cursor-pointer hover:border-gray-300 transition-all shadow-sm"
                    style="font-size: 13px; min-width: 145px;"
                >
                    ${allowedStatuses.map(status => {
                        const config = statusOptions[status];
                        return `<option value="${status}" ${current === status ? 'selected' : ''}>${config.label}</option>`;
                    }).join('')}
                </select>
                <div class="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none ${currentConfig.color}">
                    <i class="fas fa-chevron-down text-xs"></i>
                </div>
                <style>
                    #${selectId} option[value="pending"] { background-color: #fef3c7; color: #92400e; }
                    #${selectId} option[value="confirmed"] { background-color: #dbeafe; color: #1e40af; }
                    #${selectId} option[value="processing"] { background-color: #e9d5ff; color: #6b21a8; }
                    #${selectId} option[value="shipping"] { background-color: #e0e7ff; color: #3730a3; }
                    #${selectId} option[value="delivered"] { background-color: #d1fae5; color: #065f46; }
                    #${selectId} option[value="cancelled"] { background-color: #fee2e2; color: #991b1b; }
                </style>
            </div>
        `;
    }

    renderDetail(order: Order): string {
        const statusConfig: Record<string, { label: string; color: string; icon: string }> = {
            'pending': { label: 'Chờ xác nhận', color: 'bg-amber-50 text-amber-700 border-amber-200', icon: 'fa-clock' },
            'confirmed': { label: 'Đã xác nhận', color: 'bg-blue-50 text-blue-700 border-blue-200', icon: 'fa-check-circle' },
            'processing': { label: 'Đang xử lý', color: 'bg-purple-50 text-purple-700 border-purple-200', icon: 'fa-cog' },
            'shipping': { label: 'Đang giao', color: 'bg-indigo-50 text-indigo-700 border-indigo-200', icon: 'fa-shipping-fast' },
            'delivered': { label: 'Đã giao', color: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: 'fa-check-double' },
            'cancelled': { label: 'Đã hủy', color: 'bg-red-50 text-red-700 border-red-200', icon: 'fa-times-circle' }
        };
        
        const currentConfig = statusConfig[order.orderStatus] || statusConfig['pending'];
        
        return `
            <div class="flex items-center justify-between px-8 py-6 border-b-2 border-gray-100">
                <div>
                    <h3 class="font-semibold text-gray-900 mb-1" style="font-size: 22px;">Chi tiết đơn hàng #${order.orderNumber}</h3>
                    <p class="text-gray-500" style="font-size: 15px;">${new Date(order.createdAt).toLocaleString('vi-VN')}</p>
                </div>
                <div class="flex items-center gap-3">
                    <span class="inline-flex items-center px-4 py-2 rounded-xl text-sm font-medium border-2 ${currentConfig.color}">
                        <i class="fas ${currentConfig.icon} mr-2"></i>
                        ${currentConfig.label}
                    </span>
                    <button id="closeDetailBtn" class="w-11 h-11 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-all">
                        <i class="fas fa-times text-lg"></i>
                    </button>
                </div>
            </div>
            
            <div class="p-8 space-y-7">
                <div class="grid grid-cols-2 gap-7">
                    <div class="bg-gray-50 rounded-2xl p-6">
                        <h4 class="font-semibold text-gray-900 mb-4" style="font-size: 17px;">Thông tin giao hàng</h4>
                        <div class="space-y-3">
                            <div class="flex items-start gap-3">
                                <i class="fas fa-user text-gray-400 mt-1"></i>
                                <div>
                                    <div class="text-gray-500 text-sm">Người nhận</div>
                                    <div class="font-medium text-gray-900" style="font-size: 16px;">${order.shippingAddress.recipientName}</div>
                                </div>
                            </div>
                            <div class="flex items-start gap-3">
                                <i class="fas fa-phone text-gray-400 mt-1"></i>
                                <div>
                                    <div class="text-gray-500 text-sm">Số điện thoại</div>
                                    <div class="font-medium text-gray-900" style="font-size: 16px;">${order.shippingAddress.phone}</div>
                                </div>
                            </div>
                            <div class="flex items-start gap-3">
                                <i class="fas fa-map-marker-alt text-gray-400 mt-1"></i>
                                <div>
                                    <div class="text-gray-500 text-sm">Địa chỉ</div>
                                    <div class="font-medium text-gray-900" style="font-size: 16px;">${order.shippingAddress.address}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="bg-gray-50 rounded-2xl p-6">
                        <h4 class="font-semibold text-gray-900 mb-4" style="font-size: 17px;">Thanh toán & Vận chuyển</h4>
                        <div class="space-y-3">
                            <div class="flex items-start gap-3">
                                <i class="fas fa-credit-card text-gray-400 mt-1"></i>
                                <div>
                                    <div class="text-gray-500 text-sm">Thanh toán</div>
                                    <div class="font-medium text-gray-900" style="font-size: 16px;">${order.paymentMethod.toUpperCase()}</div>
                                </div>
                            </div>
                            <div class="flex items-start gap-3">
                                <i class="fas fa-truck text-gray-400 mt-1"></i>
                                <div>
                                    <div class="text-gray-500 text-sm">Vận chuyển</div>
                                    <div class="font-medium text-gray-900" style="font-size: 16px;">${order.shippingMethod.toUpperCase()}</div>
                                </div>
                            </div>
                            <div class="flex items-start gap-3">
                                <i class="fas fa-info-circle text-gray-400 mt-1"></i>
                                <div>
                                    <div class="text-gray-500 text-sm">Trạng thái</div>
                                    <div class="font-medium text-blue-600" style="font-size: 16px;">${order.orderStatus}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div>
                    <h4 class="font-semibold text-gray-900 mb-4" style="font-size: 17px;">Sản phẩm</h4>
                    <div class="space-y-3">
                        ${order.items.map(item => `
                            <div class="flex items-center gap-4 py-4 border-b border-gray-100 last:border-0">
                                <div class="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                                    <img src="${item.variant.image}" class="w-full h-full object-cover">
                                </div>
                                <div class="flex-1">
                                    <p class="font-medium text-gray-900" style="font-size: 16px;">${item.productName}</p>
                                    <p class="text-gray-500 text-sm">${item.variant.color} / ${item.size}</p>
                                </div>
                                <div class="text-right">
                                    <p class="font-semibold text-gray-900" style="font-size: 16px;">${new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.price)}</p>
                                    <p class="text-gray-500 text-sm">x${item.quantity}</p>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div class="bg-gray-50 rounded-2xl p-6 space-y-3">
                    <div class="flex justify-between" style="font-size: 16px;">
                        <span class="text-gray-600">Tạm tính</span>
                        <span class="font-medium text-gray-900">${new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(order.subtotal)}</span>
                    </div>
                    <div class="flex justify-between" style="font-size: 16px;">
                        <span class="text-gray-600">Phí vận chuyển</span>
                        <span class="font-medium text-gray-900">${new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(order.shippingFee)}</span>
                    </div>
                    <div class="flex justify-between" style="font-size: 16px;">
                        <span class="text-gray-600">Giảm giá</span>
                        <span class="font-medium text-emerald-600">-${new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(order.discount)}</span>
                    </div>
                    <div class="flex justify-between pt-3 border-t-2 border-gray-200">
                        <span class="font-semibold text-gray-900" style="font-size: 18px;">Tổng cộng</span>
                        <span class="font-bold text-blue-600" style="font-size: 20px;">${new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(order.total)}</span>
                    </div>
                </div>

                ${this.renderStatusUpdate(order)}
            </div>
        `;
    }

    private renderStatusUpdate(order: Order): string {
        const current = order.orderStatus;
        
        // Define allowed transitions
        const transitions: Record<string, { val: string; label: string; color: string; icon: string }[]> = {
            'pending': [
                { val: 'confirmed', label: 'Xác nhận đơn hàng', color: 'bg-blue-600 hover:bg-blue-700', icon: 'fa-check-circle' },
                { val: 'cancelled', label: 'Hủy đơn hàng', color: 'bg-red-600 hover:bg-red-700', icon: 'fa-times-circle' }
            ],
            'confirmed': [
                { val: 'processing', label: 'Bắt đầu xử lý', color: 'bg-purple-600 hover:bg-purple-700', icon: 'fa-cog' },
                { val: 'cancelled', label: 'Hủy đơn hàng', color: 'bg-red-600 hover:bg-red-700', icon: 'fa-times-circle' }
            ],
            'processing': [
                { val: 'shipping', label: 'Giao cho shipper', color: 'bg-indigo-600 hover:bg-indigo-700', icon: 'fa-shipping-fast' },
                { val: 'cancelled', label: 'Hủy đơn hàng', color: 'bg-red-600 hover:bg-red-700', icon: 'fa-times-circle' }
            ],
            'shipping': [
                { val: 'delivered', label: 'Đã giao thành công', color: 'bg-emerald-600 hover:bg-emerald-700', icon: 'fa-check-double' }
            ]
        };

        if (current === 'delivered' || current === 'cancelled') {
            return `
                <div class="bg-gray-50 rounded-2xl p-6 text-center">
                    <i class="fas ${current === 'delivered' ? 'fa-check-circle text-emerald-500' : 'fa-times-circle text-red-500'} text-4xl mb-3"></i>
                    <p class="text-gray-600 font-medium" style="font-size: 16px;">
                        ${current === 'delivered' ? 'Đơn hàng đã hoàn thành' : 'Đơn hàng đã bị hủy'}
                    </p>
                </div>
            `;
        }

        const options = transitions[current] || [];

        if (options.length === 0) {
            return '';
        }

        return `
            <div class="bg-blue-50 rounded-2xl p-6 border-2 border-blue-200">
                <h4 class="font-semibold text-gray-900 mb-4 flex items-center gap-2" style="font-size: 17px;">
                    <i class="fas fa-tasks text-blue-600"></i>
                    Cập nhật trạng thái đơn hàng
                </h4>
                <div class="flex items-center gap-3">
                    ${options.map(opt => `
                        <button 
                            onclick="updateOrderStatus('${order._id}', '${opt.val}')" 
                            class="flex-1 h-12 px-5 ${opt.color} text-white font-medium rounded-xl shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2.5"
                            style="font-size: 15px;"
                        >
                            <i class="fas ${opt.icon}"></i>
                            ${opt.label}
                        </button>
                    `).join('')}
                </div>
            </div>
        `;
    }
}
