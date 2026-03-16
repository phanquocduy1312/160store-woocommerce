export class AdminLoginView {
    render(): string {
        return `
        <div class="min-h-screen flex items-center justify-center bg-gray-100 font-sans">
            <div class="max-w-md w-full bg-white rounded-lg shadow-xl overflow-hidden p-8 border border-gray-200">
                <div class="text-center mb-8">
                    <h2 class="text-3xl font-bold text-gray-900 uppercase tracking-wider mb-2">Admin Panel</h2>
                    <p class="text-sm text-gray-500">Đăng nhập để truy cập hệ thống quản trị</p>
                </div>

                <form id="adminLoginForm" class="space-y-6">
                    <div>
                        <label for="email" class="block text-sm font-medium text-gray-700 mb-1">Email</label>
                        <input type="email" id="email" name="email" required 
                            class="w-full px-4 py-3 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition"
                            placeholder="admin@example.com">
                    </div>

                    <div>
                        <label for="password" class="block text-sm font-medium text-gray-700 mb-1">Mật khẩu</label>
                        <input type="password" id="password" name="password" required 
                            class="w-full px-4 py-3 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition"
                            placeholder="••••••••">
                    </div>

                    <div class="flex items-center justify-between text-sm">
                        <label class="flex items-center">
                            <input type="checkbox" class="form-checkbox text-black rounded border-gray-300">
                            <span class="ml-2 text-gray-600">Ghi nhớ đăng nhập</span>
                        </label>
                    </div>

                    <button type="submit" 
                        class="w-full bg-black text-white font-bold py-3 px-4 rounded-md hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black transition transform active:scale-95">
                        ĐĂNG NHẬP
                    </button>
                </form>

                <div class="mt-8 text-center">
                    <a href="/" class="text-sm text-gray-500 hover:text-black transition flex items-center justify-center gap-2">
                        <i class="fas fa-arrow-left"></i> Quay lại trang bán hàng
                    </a>
                </div>
            </div>
        </div>
        `;
    }

    bindEvents(loginHandler: (email: string, pass: string) => Promise<void>): void {
        const form = document.getElementById('adminLoginForm') as HTMLFormElement;

        form?.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = (document.getElementById('email') as HTMLInputElement).value;
            const password = (document.getElementById('password') as HTMLInputElement).value;
            loginHandler(email, password);
        });
    }
}
