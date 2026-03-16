import { LocationService } from "../services/LocationService.js";
import { ProfileView } from "../views/ProfileView.js";
import { CategoryModel } from "../models/CategoryModel.js";
import { API_BASE_URL } from "../config.js";

declare const Swal: any;

export class ProfileController {
    private view: ProfileView;
    private locationService: LocationService;
    private categoryModel: CategoryModel;
    private userApiUrl: string = `${API_BASE_URL}/api/user`;
    private orderApiUrl: string = `${API_BASE_URL}/api/order`;

    constructor() {
        this.view = new ProfileView();
        this.locationService = LocationService.getInstance();
        this.categoryModel = new CategoryModel();
    }

    async init(): Promise<void> {
        const token = localStorage.getItem('token');
        if (!token) {
            window.location.href = '?view=login';
            return;
        }

        try {
            const [userProfile, orders, _] = await Promise.all([
                this.fetchUserProfile(token),
                this.fetchMyOrders(token),
                this.categoryModel.fetchAllCategories()
            ]);

            const categories = this.categoryModel.getCategories();
            this.render(userProfile, orders, categories);
            this.fetchProvinces();

        } catch (error) {
            console.error('Failed to load profile data:', error);
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            localStorage.removeItem('isAuthenticated');
            window.location.href = '?view=login';
        }
    }

    render(user: any, orders: any[], categories: any[] = []): void {
        const app = document.getElementById('app');
        if (app) {
            app.innerHTML = this.view.render(user, orders, categories);
            this.view.bindEvents();
            this.bindEvents();
        }
    }

    bindEvents(): void {
        document.addEventListener('update-profile', (e: any) => this.handleUpdateProfile(e.detail));
        document.addEventListener('change-password', (e: any) => this.handleChangePassword(e.detail));

        // Avatar upload
        const avatarUpload = document.getElementById('avatar-upload') as HTMLInputElement;
        if (avatarUpload) {
            avatarUpload.addEventListener('change', (e) => this.handleAvatarUpload(e));
        }

        // Location Events
        document.addEventListener('province-changed', async (e: any) => {
            await this.fetchDistricts(e.detail.provinceId);
        });
        document.addEventListener('district-changed', async (e: any) => {
            await this.fetchWards(e.detail.districtId);
        });

        // Address Events
        document.addEventListener('add-address', (e: any) => this.handleAddAddress(e.detail));
        document.addEventListener('update-address', (e: any) => this.handleUpdateAddress(e.detail)); // Add this
        document.addEventListener('delete-address', (e: any) => this.handleDeleteAddress(e.detail.id));
        document.addEventListener('set-default-address', (e: any) => this.handleSetDefaultAddress(e.detail.id));
    }

    async handleAvatarUpload(event: Event): Promise<void> {
        const input = event.target as HTMLInputElement;
        const file = input.files?.[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            await Swal.fire({
                icon: 'error',
                title: 'Lỗi',
                text: 'Vui lòng chọn file ảnh!'
            });
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            await Swal.fire({
                icon: 'error',
                title: 'Lỗi',
                text: 'Kích thước ảnh không được vượt quá 5MB!'
            });
            return;
        }

        const token = localStorage.getItem('token');
        if (!token) return;

        try {
            Swal.fire({
                title: 'Đang tải ảnh lên...',
                allowOutsideClick: false,
                didOpen: () => Swal.showLoading()
            });

            const formData = new FormData();
            formData.append('avatar', file);

            const response = await fetch(`${this.userApiUrl}/upload-avatar`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });

            const result = await response.json();

            if (response.ok && result.success) {
                const avatarPreview = document.getElementById('avatar-preview');
                if (avatarPreview) {
                    if (avatarPreview.tagName === 'IMG') {
                        (avatarPreview as HTMLImageElement).src = result.data.avatar;
                    } else {
                        const container = avatarPreview.parentElement;
                        if (container) {
                            container.innerHTML = `<img src="${result.data.avatar}" class="w-full h-full object-cover" id="avatar-preview">`;
                        }
                    }
                }

                const user = JSON.parse(localStorage.getItem('user') || '{}');
                user.avatar = result.data.avatar;
                localStorage.setItem('user', JSON.stringify(user));

                await Swal.fire({
                    icon: 'success',
                    title: 'Thành công!',
                    text: 'Cập nhật avatar thành công',
                    timer: 1500,
                    showConfirmButton: false
                });
            } else {
                throw new Error(result.message || 'Có lỗi xảy ra');
            }
        } catch (error: any) {
            await Swal.fire({
                icon: 'error',
                title: 'Lỗi!',
                text: error.message || 'Không thể tải ảnh lên'
            });
        }
    }

    async handleUpdateAddress(data: any): Promise<void> {
        const token = localStorage.getItem('token');
        if (!token) return;

        try {
            const response = await fetch(`${this.userApiUrl}/address/${data.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();
            if (response.ok) {
                await Swal.fire({
                    icon: 'success',
                    title: 'Thành công',
                    text: 'Cập nhật địa chỉ thành công!',
                    timer: 1500
                });
                window.location.reload();
            } else {
                throw new Error(result.message || 'Cập nhật địa chỉ thất bại');
            }
        } catch (error: any) {
            Swal.fire({ icon: 'error', title: 'Lỗi', text: error.message });
        }
    }
    async fetchProvinces(): Promise<void> {
        const provinces = await this.locationService.getProvinces();
        this.view.updateProvinces(provinces);
    }

    async fetchDistricts(provinceId: string): Promise<void> {
        const districts = await this.locationService.getDistricts(provinceId);
        this.view.updateDistricts(districts);
    }

    async fetchWards(districtId: string): Promise<void> {
        const wards = await this.locationService.getWards(districtId);
        this.view.updateWards(wards);
    }
    async handleAddAddress(data: any): Promise<void> {
        const token = localStorage.getItem('token');
        if (!token) return;

        try {
            const response = await fetch(`${this.userApiUrl}/address`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();
            if (response.ok) {
                await Swal.fire({
                    icon: 'success',
                    title: 'Thành công',
                    text: 'Thêm địa chỉ thành công!',
                    timer: 1500
                });
                window.location.reload();
            } else {
                throw new Error(result.message || 'Thêm địa chỉ thất bại');
            }
        } catch (error: any) {
            Swal.fire({ icon: 'error', title: 'Lỗi', text: error.message });
        }
    }

    async handleDeleteAddress(id: string): Promise<void> {
        const token = localStorage.getItem('token');
        if (!token) return;

        try {
            const response = await fetch(`${this.userApiUrl}/address/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const result = await response.json();
            if (response.ok) {
                await Swal.fire({
                    icon: 'success',
                    title: 'Đã xóa',
                    text: 'Xóa địa chỉ nhận hàng thành công',
                    timer: 1000,
                    showConfirmButton: false
                });
                window.location.reload();
            } else {
                throw new Error(result.message || 'Xóa địa chỉ thất bại');
            }
        } catch (error: any) {
            Swal.fire({ icon: 'error', title: 'Lỗi', text: error.message });
        }
    }

    async handleSetDefaultAddress(id: string): Promise<void> {
        const token = localStorage.getItem('token');
        if (!token) return;

        try {
            const response = await fetch(`${this.userApiUrl}/address/${id}/default`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const result = await response.json();
            if (response.ok) {
                await Swal.fire({
                    toast: true,
                    position: 'top-end',
                    icon: 'success',
                    title: 'Đã đặt làm mặc định',
                    showConfirmButton: false,
                    timer: 1500
                });
                window.location.reload();
            } else {
                throw new Error(result.message || 'Đặt mặc định thất bại');
            }
        } catch (error: any) {
            Swal.fire({ icon: 'error', title: 'Lỗi', text: error.message });
        }
    }

    async fetchUserProfile(token: string): Promise<any> {
        const response = await fetch(`${this.userApiUrl}/profile`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) throw new Error('Failed to fetch profile');
        const result = await response.json();
        const user = result.data;
        localStorage.setItem('user', JSON.stringify(user));
        return user;
    }

    async fetchMyOrders(token: string): Promise<any[]> {
        const response = await fetch(`${this.orderApiUrl}/my-orders`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) throw new Error('Failed to fetch orders');
        const result = await response.json();
        return result.data || [];
    }

    async handleUpdateProfile(data: any): Promise<void> {
        const token = localStorage.getItem('token');
        if (!token) return;

        try {
            const response = await fetch(`${this.userApiUrl}/profile`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (response.ok) {
                localStorage.setItem('user', JSON.stringify(result.data));

                await Swal.fire({
                    icon: 'success',
                    title: 'Thành công',
                    text: 'Cập nhật thông tin thành công!',
                    timer: 1500
                });
                window.location.reload();
            } else {
                throw new Error(result.message || 'Cập nhật thất bại');
            }
        } catch (error: any) {
            Swal.fire({
                icon: 'error',
                title: 'Lỗi',
                text: error.message
            });
        }
    }

    async handleChangePassword(data: any): Promise<void> {
        const token = localStorage.getItem('token');
        if (!token) return;

        if (data.newPassword !== data.confirmPassword) {
            Swal.fire({
                icon: 'error',
                title: 'Lỗi',
                text: 'Mật khẩu xác nhận không khớp'
            });
            return;
        }

        try {
            const response = await fetch(`${this.userApiUrl}/change-password`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (response.ok) {
                await Swal.fire({
                    icon: 'success',
                    title: 'Thành công',
                    text: 'Đổi mật khẩu thành công!',
                    timer: 1500
                });

                (document.getElementById('password-form') as HTMLFormElement)?.reset();

            } else {
                throw new Error(result.message || 'Đổi mật khẩu thất bại');
            }
        } catch (error: any) {
            Swal.fire({
                icon: 'error',
                title: 'Lỗi',
                text: error.message
            });
        }
    }
}
