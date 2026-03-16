import { UserModel, type User } from '../../models/UserModel.js';
import { AdminUserView } from '../../views/admin/AdminUserView.js';

export class AdminUserController {
    private userModel: UserModel;
    private view: AdminUserView;
    private currentPage: number = 1;
    private searchQuery: string = '';
    private roleFilter: string = 'all';

    constructor() {
        this.userModel = new UserModel();
        this.view = new AdminUserView();
    }

    async init(): Promise<void> {
        await this.loadUsers();
    }

    async loadUsers(): Promise<void> {
        const role = this.roleFilter === 'all' ? undefined : (this.roleFilter as 'user' | 'admin');

        const result = await this.userModel.getAllUsers(
            this.currentPage,
            20,
            this.searchQuery || undefined,
            role
        );

        if (result.success && result.data) {
            this.render(result.data, result.totalPages || 1);
            this.bindEvents();
        } else {
            console.error('Failed to load users:', result.message);
            this.render([], 1);
            this.bindEvents();
        }
    }

    render(users: User[], totalPages: number): void {
        const appElement = document.getElementById('app');
        if (appElement) {
            const content = this.view.render(users, this.currentPage, totalPages, this.searchQuery, this.roleFilter);
            appElement.innerHTML = content;
        }
    }

    bindEvents(): void {
        // Search button
        const searchBtn = document.getElementById('searchBtn');
        const searchInput = document.getElementById('userSearch') as HTMLInputElement;
        const roleFilterSelect = document.getElementById('roleFilter') as HTMLSelectElement;

        if (searchBtn) {
            searchBtn.addEventListener('click', () => {
                this.searchQuery = searchInput?.value || '';
                this.roleFilter = roleFilterSelect?.value || 'all';
                this.currentPage = 1; // Reset to first page
                this.loadUsers();
            });
        }

        // Enter key in search
        if (searchInput) {
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.searchQuery = searchInput.value;
                    this.roleFilter = roleFilterSelect?.value || 'all';
                    this.currentPage = 1;
                    this.loadUsers();
                }
            });
        }

        // Pagination buttons
        const paginationButtons = document.querySelectorAll('[data-page]');
        paginationButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const page = parseInt((e.currentTarget as HTMLElement).getAttribute('data-page') || '1');
                if (page > 0) {
                    this.currentPage = page;
                    this.loadUsers();
                }
            });
        });

        // Change role buttons
        const changeRoleBtns = document.querySelectorAll('.change-role-btn');
        changeRoleBtns.forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const userId = (e.currentTarget as HTMLElement).getAttribute('data-user-id');
                const currentRole = (e.currentTarget as HTMLElement).getAttribute('data-current-role');

                if (userId && currentRole) {
                    await this.handleRoleChange(userId, currentRole as 'user' | 'admin');
                }
            });
        });

        // Delete buttons
        const deleteBtns = document.querySelectorAll('.delete-user-btn');
        deleteBtns.forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const userId = (e.currentTarget as HTMLElement).getAttribute('data-user-id');
                const userName = (e.currentTarget as HTMLElement).getAttribute('data-user-name');

                if (userId && userName) {
                    await this.handleDelete(userId, userName);
                }
            });
        });

        // Toggle status buttons
        const toggleStatusBtns = document.querySelectorAll('.toggle-status-btn');
        toggleStatusBtns.forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const userId = (e.currentTarget as HTMLElement).getAttribute('data-user-id');
                const userName = (e.currentTarget as HTMLElement).getAttribute('data-user-name');
                const isActive = (e.currentTarget as HTMLElement).getAttribute('data-is-active') === 'true';

                if (userId && userName) {
                    await this.handleToggleStatus(userId, userName, isActive);
                }
            });
        });
    }

    private async handleRoleChange(userId: string, currentRole: 'user' | 'admin'): Promise<void> {
        const newRole = currentRole === 'admin' ? 'user' : 'admin';
        const roleText = newRole === 'admin' ? 'Quản trị viên' : 'Người dùng';

        const result = await (window as any).Swal.fire({
            icon: 'question',
            title: 'Thay đổi vai trò',
            text: `Bạn có chắc muốn thay đổi vai trò thành "${roleText}"?`,
            showCancelButton: true,
            confirmButtonText: 'Xác nhận',
            cancelButtonText: 'Hủy',
            confirmButtonColor: '#3b82f6'
        });

        if (result.isConfirmed) {
            const updateResult = await this.userModel.updateUserRole(userId, newRole);

            if (updateResult.success) {
                await (window as any).Swal.fire({
                    toast: true,
                    position: 'top-end',
                    icon: 'success',
                    title: 'Cập nhật vai trò thành công',
                    showConfirmButton: false,
                    timer: 2000
                });

                // Reload users
                await this.loadUsers();
            } else {
                (window as any).Swal.fire({
                    icon: 'error',
                    title: 'Lỗi',
                    text: updateResult.message || 'Không thể cập nhật vai trò'
                });
            }
        }
    }

    private async handleDelete(userId: string, userName: string): Promise<void> {
        const result = await (window as any).Swal.fire({
            icon: 'warning',
            title: 'Xóa người dùng',
            html: `Bạn có chắc muốn xóa người dùng <strong>${userName}</strong>?<br><small class="text-red-600">Hành động này không thể hoàn tác!</small>`,
            showCancelButton: true,
            confirmButtonText: 'Xóa',
            cancelButtonText: 'Hủy',
            confirmButtonColor: '#dc2626'
        });

        if (result.isConfirmed) {
            const deleteResult = await this.userModel.deleteUser(userId);

            if (deleteResult.success) {
                await (window as any).Swal.fire({
                    toast: true,
                    position: 'top-end',
                    icon: 'success',
                    title: 'Đã xóa người dùng',
                    showConfirmButton: false,
                    timer: 2000
                });

                // Reload users
                await this.loadUsers();
            } else {
                (window as any).Swal.fire({
                    icon: 'error',
                    title: 'Lỗi',
                    text: deleteResult.message || 'Không thể xóa người dùng'
                });
            }
        }
    }

    private async handleToggleStatus(userId: string, userName: string, currentStatus: boolean): Promise<void> {
        const newStatus = !currentStatus;
        const statusText = newStatus ? 'kích hoạt' : 'vô hiệu hóa';
        const actionText = newStatus ? 'Kích hoạt' : 'Vô hiệu hóa';

        const result = await (window as any).Swal.fire({
            icon: 'question',
            title: `${actionText} tài khoản`,
            html: `Bạn có chắc muốn ${statusText} tài khoản <strong>${userName}</strong>?${!newStatus ? '<br><small class="text-red-600">Người dùng sẽ không thể đăng nhập khi tài khoản bị vô hiệu hóa.</small>' : ''}`,
            showCancelButton: true,
            confirmButtonText: actionText,
            cancelButtonText: 'Hủy',
            confirmButtonColor: newStatus ? '#10b981' : '#f59e0b'
        });

        if (result.isConfirmed) {
            const updateResult = await this.userModel.updateUserStatus(userId, newStatus);

            if (updateResult.success) {
                await (window as any).Swal.fire({
                    toast: true,
                    position: 'top-end',
                    icon: 'success',
                    title: `Đã ${statusText} tài khoản`,
                    showConfirmButton: false,
                    timer: 2000
                });

                // Reload users
                await this.loadUsers();
            } else {
                (window as any).Swal.fire({
                    icon: 'error',
                    title: 'Lỗi',
                    text: updateResult.message || `Không thể ${statusText} tài khoản`
                });
            }
        }
    }
}
