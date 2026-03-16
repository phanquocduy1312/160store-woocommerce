import { AdminBaseView } from './AdminBaseView.js';
import type { User } from '../../models/UserModel.js';

export class AdminUserView {
    private baseView: AdminBaseView;

    constructor() {
        this.baseView = new AdminBaseView();
    }

    render(users: User[], currentPage: number, totalPages: number, searchQuery: string = '', roleFilter: string = 'all'): string {
        const content = `
            <div class="space-y-6">
                <!-- Header -->
                <div class="flex items-center justify-between">
                    <div>
                        <h2 class="text-2xl font-bold text-gray-900">Khách hàng</h2>
                        <p class="text-sm text-gray-500 mt-1">Quản lý tài khoản khách hàng</p>
                    </div>
                </div>

                <!-- Filters -->
                <div class="bg-white rounded-lg border border-gray-200 p-4">
                    <div class="flex flex-col md:flex-row gap-3">
                        <div class="flex-1">
                            <input 
                                type="text" 
                                id="userSearch" 
                                placeholder="Tìm kiếm theo tên hoặc email..." 
                                value="${searchQuery}"
                                class="w-full h-10 px-3 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                        </div>
                        
                        <select 
                            id="roleFilter" 
                            class="w-full md:w-40 h-10 px-3 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="all" ${roleFilter === 'all' ? 'selected' : ''}>Tất cả vai trò</option>
                            <option value="user" ${roleFilter === 'user' ? 'selected' : ''}>Người dùng</option>
                            <option value="admin" ${roleFilter === 'admin' ? 'selected' : ''}>Quản trị viên</option>
                        </select>
                        
                        <select 
                            id="statusFilter" 
                            class="w-full md:w-40 h-10 px-3 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="all">Tất cả trạng thái</option>
                            <option value="active">Hoạt động</option>
                            <option value="inactive">Vô hiệu hóa</option>
                        </select>
                        
                        <button 
                            id="searchBtn" 
                            class="h-10 px-4 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            <i class="fas fa-search mr-2 text-xs"></i>
                            Tìm kiếm
                        </button>
                    </div>
                </div>

                <!-- Table -->
                <div class="bg-white rounded-lg border border-gray-200 overflow-hidden">
                    <div class="overflow-x-auto">
                        <table class="w-full">
                            <thead class="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Người dùng</th>
                                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Điện thoại</th>
                                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vai trò</th>
                                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Trạng thái</th>
                                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ngày tạo</th>
                                    <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-gray-200">
                                ${users.length > 0 ? users.map(user => this.renderUserRow(user)).join('') : this.renderEmptyRow()}
                            </tbody>
                        </table>
                    </div>

                    ${this.renderPagination(currentPage, totalPages)}
                </div>
            </div>
        `;

        return this.baseView.render(content, 'users');
    }

    private renderUserRow(user: User): string {
        const roleClass = user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800';
        const roleIcon = user.role === 'admin' ? 'fa-crown' : 'fa-user';

        return `
            <tr class="hover:bg-gray-50 transition-colors">
                <td class="px-6 py-4">
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 flex-shrink-0">
                            ${user.avatar
                ? `<img class="w-10 h-10 rounded-full object-cover" src="${user.avatar}" alt="${user.name}">`
                : `<div class="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 text-sm font-semibold">${user.name.charAt(0).toUpperCase()}</div>`
            }
                        </div>
                        <div>
                            <div class="text-sm font-medium text-gray-900">${user.name}</div>
                            <div class="text-xs text-gray-500">ID: ${user._id.slice(-8)}</div>
                        </div>
                    </div>
                </td>
                <td class="px-6 py-4">
                    <div class="text-sm text-gray-900">${user.email}</div>
                </td>
                <td class="px-6 py-4">
                    <div class="text-sm text-gray-900">${user.phone || 'Chưa có'}</div>
                </td>
                <td class="px-6 py-4">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${roleClass}">
                        <i class="fas ${roleIcon} mr-1"></i>
                        ${user.role === 'admin' ? 'Admin' : 'User'}
                    </span>
                </td>
                <td class="px-6 py-4">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${user.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}">
                        <i class="fas ${user.isActive ? 'fa-check-circle' : 'fa-ban'} mr-1"></i>
                        ${user.isActive ? 'Hoạt động' : 'Vô hiệu hóa'}
                    </span>
                </td>
                <td class="px-6 py-4 text-sm text-gray-500">
                    ${new Date(user.createdAt).toLocaleDateString('vi-VN')}
                </td>
                <td class="px-6 py-4 text-center">
                    <div class="flex items-center justify-center gap-2">
                        <button 
                            class="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors change-role-btn" 
                            data-user-id="${user._id}"
                            data-current-role="${user.role}"
                            title="Thay đổi vai trò"
                        >
                            <i class="fas fa-user-cog text-sm"></i>
                        </button>
                        <button 
                            class="w-8 h-8 flex items-center justify-center text-gray-400 ${user.isActive ? 'hover:text-red-600 hover:bg-red-50' : 'hover:text-green-600 hover:bg-green-50'} rounded-lg transition-colors toggle-status-btn" 
                            data-user-id="${user._id}"
                            data-user-name="${user.name}"
                            data-is-active="${user.isActive}"
                            title="${user.isActive ? 'Vô hiệu hóa' : 'Kích hoạt'}"
                        >
                            <i class="fas ${user.isActive ? 'fa-user-slash' : 'fa-user-check'} text-sm"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }

    private renderEmptyRow(): string {
        return `
            <tr>
                <td colspan="7" class="px-6 py-16 text-center">
                    <div class="flex flex-col items-center">
                        <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                            <i class="fas fa-users text-2xl text-gray-400"></i>
                        </div>
                        <h3 class="text-sm font-medium text-gray-900 mb-1">Không tìm thấy người dùng</h3>
                        <p class="text-sm text-gray-500">Thử điều chỉnh bộ lọc của bạn</p>
                    </div>
                </td>
            </tr>
        `;
    }

    private renderPagination(currentPage: number, totalPages: number): string {
        if (totalPages <= 1) return '';

        const pages = [];
        const maxVisible = 5;
        let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
        let endPage = Math.min(totalPages, startPage + maxVisible - 1);

        if (endPage - startPage < maxVisible - 1) {
            startPage = Math.max(1, endPage - maxVisible + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            pages.push(i);
        }

        return `
            <div class="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                <div class="text-sm text-gray-700">
                    Trang <span class="font-medium">${currentPage}</span> / <span class="font-medium">${totalPages}</span>
                </div>
                <div class="flex items-center gap-2">
                    <button 
                        class="w-9 h-9 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        data-page="${currentPage - 1}"
                        ${currentPage === 1 ? 'disabled' : ''}
                    >
                        <i class="fas fa-chevron-left text-sm"></i>
                    </button>
                    
                    ${pages.map(page => `
                        <button 
                            class="w-9 h-9 flex items-center justify-center text-sm font-medium rounded-lg transition-colors ${page === currentPage ? 'bg-blue-600 text-white' : 'text-gray-700 hover:bg-gray-100'}"
                            data-page="${page}"
                        >
                            ${page}
                        </button>
                    `).join('')}
                    
                    <button 
                        class="w-9 h-9 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        data-page="${currentPage + 1}"
                        ${currentPage === totalPages ? 'disabled' : ''}
                    >
                        <i class="fas fa-chevron-right text-sm"></i>
                    </button>
                </div>
            </div>
        `;
    }
}
