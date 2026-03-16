import { AdminLoginView } from "../../views/admin/AdminLoginView.js";
import { API_BASE_URL } from "../../config.js";

export class AdminLoginController {
    private view: AdminLoginView;

    constructor() {
        this.view = new AdminLoginView();
    }

    render(): string {
        return this.view.render();
    }

    init(): void {
        this.view.bindEvents(this.handleLogin.bind(this));
    }

    private async handleLogin(email: string, pass: string): Promise<void> {
        try {
            // Real API Call
            const response = await fetch(`${API_BASE_URL}/api/user/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email: email, password: pass })
            });

            const result = await response.json();

            if (response.ok && result.success) {
                const user = result.data.user;

                // Check Role
                // Accepting 'admin' or 'dmin' (as per user request typo possibility) or strictly 'admin'
                // User said "role la dmin", likely data in DB is 'dmin' or they meant 'admin'. 
                // Let's allow both for robustness based on user prompt, or just 'admin' if standard.
                // Converting to lowercase for comparison.
                const role = (user.role || '').toString().toLowerCase();

                if (role === 'admin' || role === 'dmin') {
                    // Save admin token with separate key
                    localStorage.setItem('adminToken', result.data.token);
                    localStorage.setItem('adminUser', JSON.stringify(user));

                    (window as any).Swal.fire({
                        icon: 'success',
                        title: 'Đăng nhập thành công!',
                        text: 'Chào mừng trở lại trang quản trị.',
                        timer: 1500,
                        showConfirmButton: false
                    }).then(() => {
                        window.location.href = '?view=admin_dashboard';
                    });
                } else {
                    throw new Error("Tài khoản của bạn không có quyền truy cập trang Quản trị (Role: " + user.role + ")");
                }
            } else {
                throw new Error(result.message || "Email hoặc mật khẩu không đúng.");
            }
        } catch (error) {
            console.error(error);
            (window as any).Swal.fire({
                icon: 'error',
                title: 'Đăng nhập thất bại',
                text: (error as Error).message || 'Lỗi kết nối server'
            });
        }
    }
}
