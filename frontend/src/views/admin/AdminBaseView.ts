import { NotificationModel, Notification } from "../../models/NotificationModel.js";
import { UserModel } from "../../models/UserModel.js";

export class AdminBaseView {
    private notificationModel = new NotificationModel();
    private userModel = new UserModel();

    render(content: string, activeItem: string = 'dashboard'): string {
        return `
        <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
            * { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
        </style>
        <div class="flex h-screen bg-gray-50">
            <!-- Sidebar -->
            <aside class="w-64 bg-white border-r border-gray-200 flex flex-col fixed inset-y-0 left-0 z-50 lg:static lg:translate-x-0 -translate-x-full" id="adminSidebar">
                <!-- Brand -->
                <div class="h-16 flex items-center px-6 border-b border-gray-100">
                    <span class="text-xl font-bold text-gray-900">160Store</span>
                    <span class="ml-2 text-xs font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded">Admin</span>
                </div>
                
                <!-- Navigation -->
                <nav class="flex-1 overflow-y-auto py-4 px-3">
                    ${this.renderNavItem('dashboard', 'Dashboard', 'fas fa-home', activeItem)}
                    
                    <div class="my-4 px-3">
                        <div class="text-xs font-semibold text-gray-500 uppercase tracking-wider">Quản lý</div>
                    </div>
                    
                    ${this.renderNavItem('orders', 'Đơn hàng', 'fas fa-shopping-cart', activeItem)}
                    ${this.renderNavItem('products', 'Sản phẩm', 'fas fa-box', activeItem)}
                    ${this.renderNavItem('categories', 'Danh mục', 'fas fa-folder', activeItem)}
                    ${this.renderNavItem('vouchers', 'Voucher', 'fas fa-ticket-alt', activeItem)}
                    ${this.renderNavItem('users', 'Khách hàng', 'fas fa-users', activeItem)}
                    ${this.renderNavItem('reviews', 'Đánh giá', 'fas fa-star', activeItem)}
                </nav>

                <!-- User Section -->
                <div class="p-4 border-t border-gray-100">
                    <div class="flex items-center gap-3 mb-3">
                        <div id="admin-sidebar-avatar-container" class="w-10 h-10 rounded-full overflow-hidden bg-gray-200 hidden">
                            <img id="admin-sidebar-avatar" src="" class="w-full h-full object-cover">
                        </div>
                        <div id="admin-sidebar-initials" class="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-semibold">AD</div>
                        <div class="flex-1 min-w-0">
                            <div id="admin-sidebar-name" class="text-sm font-semibold text-gray-900 truncate">Admin</div>
                            <div class="text-xs text-gray-500">Quản trị viên</div>
                        </div>
                    </div>
                    <button id="adminLogoutBtn" class="w-full h-9 flex items-center justify-center text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
                        <i class="fas fa-sign-out-alt mr-2 text-xs"></i>
                        Đăng xuất
                    </button>
                </div>
            </aside>

            <!-- Overlay -->
            <div class="fixed inset-0 bg-gray-900/50 z-40 hidden lg:hidden" id="sidebarOverlay"></div>

            <!-- Main Content -->
            <div class="flex-1 flex flex-col overflow-hidden">
                <!-- Header -->
                <header class="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
                    <div class="flex items-center gap-4">
                        <button class="lg:hidden w-9 h-9 flex items-center justify-center hover:bg-gray-100 rounded-lg transition-colors" id="sidebarToggle">
                            <i class="fas fa-bars text-gray-600"></i>
                        </button>
                        <h1 class="text-lg font-semibold text-gray-900">${this.getPageTitle(activeItem)}</h1>
                    </div>

                    <div class="flex items-center gap-3">
                        <div class="relative" id="notification-bell">
                            <button class="w-9 h-9 flex items-center justify-center hover:bg-gray-100 rounded-lg transition-colors relative">
                                <i class="far fa-bell text-gray-600"></i>
                                <span id="notif-badge" class="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full hidden"></span>
                            </button>
                            
                            <div id="notif-dropdown" class="absolute right-0 top-full mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 hidden z-50">
                                <div class="p-4 border-b border-gray-100">
                                    <div class="flex items-center justify-between">
                                        <h3 class="text-sm font-semibold text-gray-900">Thông báo</h3>
                                        <button id="mark-read-all" class="text-xs font-medium text-blue-600 hover:text-blue-700">Đánh dấu đã đọc</button>
                                    </div>
                                </div>
                                <div id="notif-list" class="max-h-96 overflow-y-auto">
                                    <div class="p-4 text-center text-sm text-gray-500">Đang tải...</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </header>

                <!-- Content -->
                <main class="flex-1 overflow-y-auto p-6">
                    <div class="max-w-7xl mx-auto">
                        <div id="main-content">
                            ${content}
                        </div>
                    </div>
                </main>
            </div>
        </div>
        `;
    }

    private renderNavItem(id: string, label: string, iconClass: string, activeId: string): string {
        const isActive = id === activeId;
        const baseClass = "flex items-center gap-3 h-9 px-3 text-sm font-medium rounded-lg transition-colors mb-1";
        const activeClass = "bg-blue-50 text-blue-600";
        const inactiveClass = "text-gray-700 hover:bg-gray-100";

        return `
        <a href="?view=admin_${id}" class="${baseClass} ${isActive ? activeClass : inactiveClass}">
            <i class="${iconClass} w-4 text-center"></i>
            <span>${label}</span>
        </a>
        `;
    }

    private getPageTitle(activeItem: string): string {
        const titles: Record<string, string> = {
            dashboard: 'Dashboard',
            products: 'Sản phẩm',
            orders: 'Đơn hàng',
            reviews: 'Đánh giá',
            users: 'Khách hàng',
            categories: 'Danh mục',
            vouchers: 'Voucher'
        };
        return titles[activeItem] || 'Admin';
    }

    public bindEvents(): void {
        const sidebar = document.getElementById('adminSidebar');
        const overlay = document.getElementById('sidebarOverlay');
        const toggleBtn = document.getElementById('sidebarToggle');

        const toggleSidebar = () => {
            if (sidebar) {
                const isClosed = sidebar.classList.contains('-translate-x-full');
                if (isClosed) {
                    sidebar.classList.remove('-translate-x-full');
                    overlay?.classList.remove('hidden');
                } else {
                    sidebar.classList.add('-translate-x-full');
                    overlay?.classList.add('hidden');
                }
            }
        }

        if (toggleBtn) toggleBtn.addEventListener('click', toggleSidebar);
        if (overlay) overlay.addEventListener('click', toggleSidebar);

        const logoutBtn = document.getElementById('adminLogoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', async () => {
                const result = await (window as any).Swal.fire({
                    title: 'Đăng xuất?',
                    text: 'Bạn có chắc muốn đăng xuất?',
                    icon: 'warning',
                    showCancelButton: true,
                    confirmButtonText: 'Đăng xuất',
                    cancelButtonText: 'Hủy',
                    confirmButtonColor: '#2563eb',
                    cancelButtonColor: '#6b7280'
                });

                if (result.isConfirmed) {
                    localStorage.removeItem('adminToken'); // Remove adminToken
                    localStorage.removeItem('adminUser'); // Remove adminUser
                    window.location.href = '?view=admin_login';
                }
            });
        }

        const notifBell = document.getElementById('notification-bell');
        const notifDropdown = document.getElementById('notif-dropdown');
        const notifBadge = document.getElementById('notif-badge');
        const notifList = document.getElementById('notif-list');
        const markAllBtn = document.getElementById('mark-read-all');

        notifBell?.addEventListener('click', (e) => {
            e.stopPropagation();
            notifDropdown?.classList.toggle('hidden');
        });

        document.addEventListener('click', (e) => {
            if (!notifBell?.contains(e.target as Node)) {
                notifDropdown?.classList.add('hidden');
            }
        });

        markAllBtn?.addEventListener('click', async (e) => {
            e.stopPropagation();
            await this.notificationModel.markAllAsRead();
            if (notifList && notifBadge) this.loadNotifications(notifList, notifBadge);
        });

        if (notifList && notifBadge) {
            this.loadNotifications(notifList, notifBadge);
        }

        this.fetchAndDisplayUser();
    }

    private async fetchAndDisplayUser() {
        try {
            // Read from adminUser in localStorage instead of API
            const adminUserStr = localStorage.getItem('adminUser');
            if (!adminUserStr) {
                console.log('No admin user found');
                return;
            }

            const user = JSON.parse(adminUserStr);

            const sidebarName = document.getElementById('admin-sidebar-name');
            const sidebarInitials = document.getElementById('admin-sidebar-initials');
            const sidebarAvatarImg = document.getElementById('admin-sidebar-avatar') as HTMLImageElement;
            const sidebarAvatarContainer = document.getElementById('admin-sidebar-avatar-container');

            if (sidebarName) sidebarName.textContent = user.name || 'Admin';

            const avatarUrl = user.avatar || null;
            const initials = user.name ? user.name.charAt(0).toUpperCase() : 'A';

            if (avatarUrl) {
                if (sidebarAvatarContainer) sidebarAvatarContainer.classList.remove('hidden');
                if (sidebarInitials) sidebarInitials.classList.add('hidden');
                if (sidebarAvatarImg) sidebarAvatarImg.src = avatarUrl;
            } else {
                if (sidebarAvatarContainer) sidebarAvatarContainer.classList.add('hidden');
                if (sidebarInitials) {
                    sidebarInitials.classList.remove('hidden');
                    sidebarInitials.textContent = initials;
                }
            }
        } catch (error) {
            console.error('Failed to load admin user profile', error);
        }
    }

    private async loadNotifications(listEl: HTMLElement, badgeEl: HTMLElement) {
        try {
            const data = await this.notificationModel.getNotifications(1, 10);
            const notifications: Notification[] = data.notifications || [];
            const unreadCount = data.unreadCount || 0;

            if (unreadCount > 0) {
                badgeEl.classList.remove('hidden');
            } else {
                badgeEl.classList.add('hidden');
            }

            if (notifications.length === 0) {
                listEl.innerHTML = '<div class="p-8 text-center text-sm text-gray-500">Không có thông báo</div>';
                return;
            }

            listEl.innerHTML = notifications.map(n => `
                <div class="p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors ${n.isRead ? '' : 'bg-blue-50'}" onclick="window.markNotifRead('${n._id}')">
                    <div class="flex gap-3">
                        <div class="flex-shrink-0 w-8 h-8 rounded-full ${this.getNotifBg(n.type)} flex items-center justify-center">
                            ${this.getNotifIcon(n.type)}
                        </div>
                        <div class="flex-1 min-w-0">
                            <p class="text-sm ${n.isRead ? 'text-gray-600' : 'font-semibold text-gray-900'}">${n.title}</p>
                            <p class="text-xs text-gray-500 mt-1">${n.message}</p>
                            <p class="text-xs text-gray-400 mt-1">${new Date(n.createdAt).toLocaleString('vi-VN')}</p>
                        </div>
                        ${!n.isRead ? '<span class="flex-shrink-0 w-2 h-2 bg-blue-600 rounded-full mt-2"></span>' : ''}
                    </div>
                </div>
            `).join('');

            (window as any).markNotifRead = async (id: string) => {
                await this.notificationModel.markAsRead(id);
                this.loadNotifications(listEl, badgeEl);
            };

        } catch (err) {
            console.error(err);
            listEl.innerHTML = '<div class="p-8 text-center text-sm text-red-500">Lỗi tải thông báo</div>';
        }
    }

    private getNotifIcon(type: string): string {
        const icons: Record<string, string> = {
            order: '<i class="fas fa-shopping-cart text-blue-600 text-xs"></i>',
            review: '<i class="fas fa-star text-yellow-500 text-xs"></i>',
            user: '<i class="fas fa-user text-green-600 text-xs"></i>'
        };
        return icons[type] || '<i class="fas fa-bell text-gray-600 text-xs"></i>';
    }

    private getNotifBg(type: string): string {
        const backgrounds: Record<string, string> = {
            order: 'bg-blue-100',
            review: 'bg-yellow-100',
            user: 'bg-green-100'
        };
        return backgrounds[type] || 'bg-gray-100';
    }
}
