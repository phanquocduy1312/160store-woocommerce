import { LoginView } from "../views/LoginView.js";
import { API_BASE_URL } from "../config.js";

declare const Swal: any;

export class LoginController {
    private view: LoginView;
    private apiUrl: string = `${API_BASE_URL}/api/user`;

    constructor() {
        this.view = new LoginView();
    }

    async init(): Promise<void> {
        this.render();
    }

    render(): void {
        const app = document.getElementById('app');
        if (app) {
            app.innerHTML = this.view.render();
            this.view.bindEvents();
            this.bindEvents();
        }
    }

    bindEvents(): void {
        document.addEventListener('login-submit', (e: any) => this.handleLogin(e.detail));
        document.addEventListener('register-submit', (e: any) => this.handleRegister(e.detail));
    }

    async handleLogin(data: any): Promise<void> {
        try {
            const response = await fetch(`${this.apiUrl}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (response.ok && result.success) {
    
                localStorage.setItem('token', result.data.token);
                localStorage.setItem('user', JSON.stringify(result.data.user));
                localStorage.setItem('isAuthenticated', 'true'); 

                await Swal.fire({
                    icon: 'success',
                    title: 'Đăng nhập thành công!',
                    text: `Xin chào ${result.data.user.name}`,
                    timer: 1500,
                    showConfirmButton: false
                });
                window.dispatchEvent(new Event('auth-changed'));

                window.location.href = '?view=home';
            } else if (response.status === 403 && result.isBlocked) {
                // Handle blocked account
                await Swal.fire({
                    icon: 'error',
                    title: 'Tài khoản bị khóa',
                    html: `${result.message}<br><br><small class="text-gray-600">Nếu bạn cho rằng đây là nhầm lẫn, vui lòng liên hệ với chúng tôi.</small>`,
                    confirmButtonText: 'Đã hiểu',
                    confirmButtonColor: '#dc2626'
                });
            } else {
                throw new Error(result.message || 'Đăng nhập thất bại');
            }
        } catch (error: any) {
            Swal.fire({
                icon: 'error',
                title: 'Lỗi',
                text: error.message
            });
        }
    }

    async handleRegister(data: any): Promise<void> {
        if (data.password !== data.confirmPassword) {
            Swal.fire({
                icon: 'error',
                title: 'Lỗi',
                text: 'Mật khẩu xác nhận không khớp!'
            });
            return;
        }

        try {
            const payload = {
                name: data.name,
                email: data.email,
                phone: data.phone,
                password: data.password
            };

            const response = await fetch(`${this.apiUrl}/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            const result = await response.json();

            if (response.ok && result.success) {
                await Swal.fire({
                    icon: 'success',
                    title: 'Đăng ký thành công!',
                    text: 'Vui lòng đăng nhập để tiếp tục.',
                    confirmButtonText: 'Đăng nhập ngay',
                    confirmButtonColor: '#000'
                });
                const loginTab = document.getElementById('tab-login');
                if (loginTab) loginTab.click();

            } else {
                throw new Error(result.message || 'Đăng ký thất bại');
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
