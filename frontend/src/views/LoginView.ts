import { SharedComponents } from "./SharedComponents.js";

export class LoginView {
    private sharedComponents: SharedComponents;

    constructor() {
        this.sharedComponents = new SharedComponents();
    }

    render(): string {
        return `
        <div class="w-full h-auto fixed top-0 left-0 z-[1000] bg-white shadow-sm font-sans">
            ${this.sharedComponents.renderHeader()}
        </div>

        <section class="w-full min-h-screen flex items-center justify-center py-10 font-sans text-[#333] mt-[155px]">
            <style>
                /* Hiệu ứng Fade in nhẹ khi chuyển tab */
                .fade-in {
                    animation: fadeIn 0.3s ease-in-out;
                }
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(5px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            </style>
            
            <div class="w-full max-w-[480px] mx-4 bg-white shadow-[0_4px_30px_rgba(0,0,0,0.04)] border border-gray-100 p-8 md:p-10 relative rounded-[2px]">
                
                <div class="flex border-b border-gray-200 mb-8">
                    <button id="tab-login" class="w-1/2 pb-4 text-center font-bold text-[14px] uppercase border-b-2 border-black tracking-wide transition-all text-black">
                        Đăng nhập
                    </button>
                    <button id="tab-register" class="w-1/2 pb-4 text-center font-medium text-[14px] uppercase border-b-2 border-transparent text-gray-400 hover:text-black hover:border-gray-200 transition-all tracking-wide">
                        Đăng ký
                    </button>
                </div>

                <div id="login-form" class="fade-in block">
                    <form id="form-login" class="space-y-5">
                        <div class="space-y-1">
                            <label class="text-[12px] font-bold uppercase text-gray-800 ml-1">Email <span class="text-red-500">*</span></label>
                            <input type="email" id="login-email" placeholder="Nhập email" class="w-full h-11 px-4 border border-gray-300 rounded-[2px] text-[14px] outline-none focus:border-black transition-colors placeholder-gray-400 bg-white" required>
                        </div>

                        <div class="space-y-1">
                            <label class="text-[12px] font-bold uppercase text-gray-800 ml-1">Mật khẩu <span class="text-red-500">*</span></label>
                            <input type="password" id="login-password" placeholder="Nhập mật khẩu" class="w-full h-11 px-4 border border-gray-300 rounded-[2px] text-[14px] outline-none focus:border-black transition-colors placeholder-gray-400 bg-white" required>
                        </div>

                        <div class="flex items-center justify-between pt-1">
                            <label class="flex items-center cursor-pointer group">
                                <input type="checkbox" class="peer sr-only">
                                <div class="w-4 h-4 border border-gray-300 rounded-[2px] peer-checked:bg-black peer-checked:border-black transition-all flex items-center justify-center">
                                    <svg class="w-3 h-3 text-white fill-current opacity-0 peer-checked:opacity-100" viewBox="0 0 20 20"><path d="M0 11l2-2 5 5L18 3l2 2L7 18z"/></svg>
                                </div>
                                <span class="ml-2 text-[13px] text-gray-600 group-hover:text-black transition-colors">Ghi nhớ đăng nhập</span>
                            </label>
                            <a href="#" class="text-[13px] text-gray-500 underline hover:text-black transition-colors">Quên mật khẩu?</a>
                        </div>

                        <button type="submit" class="w-full h-12 bg-black text-white text-[13px] font-bold uppercase tracking-widest rounded-[2px] hover:bg-gray-800 transition-all mt-4 shadow-lg shadow-gray-200">
                            Đăng nhập
                        </button>

                        <div class="relative flex py-4 items-center">
                            <div class="flex-grow border-t border-gray-200"></div>
                            <span class="flex-shrink-0 mx-4 text-gray-400 text-[11px] uppercase tracking-wider bg-white px-2">Hoặc đăng nhập với</span>
                            <div class="flex-grow border-t border-gray-200"></div>
                        </div>

                        <div class="grid grid-cols-2 gap-4">
                            <button type="button" class="flex items-center justify-center h-10 border border-gray-300 rounded-[2px] hover:bg-gray-50 hover:border-gray-400 transition-all group">
                                <svg class="w-5 h-5 text-[#1877F2] group-hover:scale-110 transition-transform" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.791-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                                <span class="ml-2 text-[12px] font-bold text-gray-600 group-hover:text-black">Facebook</span>
                            </button>
                            <button type="button" class="flex items-center justify-center h-10 border border-gray-300 rounded-[2px] hover:bg-gray-50 hover:border-gray-400 transition-all group">
                                <svg class="w-5 h-5 group-hover:scale-110 transition-transform" viewBox="0 0 24 24"><path fill="#EA4335" d="M12 4.8c2.2 0 4.1.8 5.6 2.3l4.2-4.2C19.2 1.1 15.9 0 12 0 7.2 0 2.9 2.8.9 6.9l5 3.9C7.1 7.2 9.3 4.8 12 4.8z"/><path fill="#34A853" d="M23.5 12.2c0-.9-.1-1.6-.2-2.4H12v4.5h6.5c-.3 1.6-1.2 3-2.6 3.9l4.1 3.2c2.4-2.2 3.8-5.4 3.8-9.2z"/><path fill="#4A90E2" d="M5.9 10.8l-5-3.9C.3 8.3 0 10.1 0 12s.3 3.7.9 5.1l5-3.9c-.3-.7-.5-1.5-.5-2.4s.2-1.7.5-2.4z"/><path fill="#FBBC05" d="M12 24c3.2 0 6-1.1 8-2.9l-4.1-3.2c-1.1.7-2.5 1.2-3.9 1.2-2.7 0-4.9-1.8-5.8-4.2l-5 3.9C2.9 21.2 7.2 24 12 24z"/></svg>
                                <span class="ml-2 text-[12px] font-bold text-gray-600 group-hover:text-black">Google</span>
                            </button>
                        </div>

                        <div class="mt-8 text-center pt-2">
                            <p class="text-[13px] text-gray-500">
                                Bạn chưa có tài khoản? <button type="button" id="link-register" class="font-bold text-black underline hover:text-gray-700 ml-1">Đăng ký ngay</button>
                            </p>
                        </div>
                    </form>
                </div>

                <div id="register-form" class="hidden">
                    <form id="form-register" class="space-y-4">
                        <div class="space-y-1">
                            <label class="text-[12px] font-bold uppercase text-gray-800 ml-1">Họ và tên <span class="text-red-500">*</span></label>
                            <input type="text" id="register-name" placeholder="Nhập họ và tên" class="w-full h-11 px-4 border border-gray-300 rounded-[2px] text-[14px] outline-none focus:border-black transition-colors placeholder-gray-400 bg-white" required>
                        </div>

                         <div class="space-y-1">
                            <label class="text-[12px] font-bold uppercase text-gray-800 ml-1">Email <span class="text-red-500">*</span></label>
                            <input type="email" id="register-email" placeholder="Nhập email" class="w-full h-11 px-4 border border-gray-300 rounded-[2px] text-[14px] outline-none focus:border-black transition-colors placeholder-gray-400 bg-white" required>
                        </div>

                        <div class="space-y-1">
                            <label class="text-[12px] font-bold uppercase text-gray-800 ml-1">Số điện thoại <span class="text-red-500">*</span></label>
                            <input type="tel" id="register-phone" placeholder="Nhập số điện thoại" class="w-full h-11 px-4 border border-gray-300 rounded-[2px] text-[14px] outline-none focus:border-black transition-colors placeholder-gray-400 bg-white" required>
                        </div>

                        <div class="space-y-1">
                            <label class="text-[12px] font-bold uppercase text-gray-800 ml-1">Mật khẩu <span class="text-red-500">*</span></label>
                            <input type="password" id="register-password" placeholder="Nhập mật khẩu" class="w-full h-11 px-4 border border-gray-300 rounded-[2px] text-[14px] outline-none focus:border-black transition-colors placeholder-gray-400 bg-white" required>
                        </div>

                        <div class="space-y-1">
                            <label class="text-[12px] font-bold uppercase text-gray-800 ml-1">Nhập lại mật khẩu <span class="text-red-500">*</span></label>
                            <input type="password" id="register-confirm-password" placeholder="Xác nhận lại mật khẩu" class="w-full h-11 px-4 border border-gray-300 rounded-[2px] text-[14px] outline-none focus:border-black transition-colors placeholder-gray-400 bg-white" required>
                        </div>

                        <div class="flex items-start pt-2">
                            <label class="flex items-center cursor-pointer group mt-[2px]">
                                <input type="checkbox" class="peer sr-only" checked>
                                <div class="w-4 h-4 border border-gray-300 rounded-[2px] peer-checked:bg-black peer-checked:border-black transition-all flex items-center justify-center flex-shrink-0">
                                    <svg class="w-3 h-3 text-white fill-current opacity-0 peer-checked:opacity-100" viewBox="0 0 20 20"><path d="M0 11l2-2 5 5L18 3l2 2L7 18z"/></svg>
                                </div>
                            </label>
                            <span class="ml-2 text-[12px] text-gray-500 leading-snug">
                                Tôi đồng ý với các <a href="#" class="underline text-black font-medium hover:text-gray-600">điều khoản</a> & <a href="#" class="underline text-black font-medium hover:text-gray-600">chính sách</a>.
                            </span>
                        </div>

                        <button type="submit" class="w-full h-12 bg-black text-white text-[13px] font-bold uppercase tracking-widest rounded-[2px] hover:bg-gray-800 transition-all mt-2 shadow-lg shadow-gray-200">
                            Đăng ký ngay
                        </button>

                        <div class="mt-6 text-center pt-2">
                            <p class="text-[13px] text-gray-500">
                                Bạn đã có tài khoản? <button type="button" id="link-login" class="font-bold text-black underline hover:text-gray-700 ml-1">Đăng nhập ngay</button>
                            </p>
                        </div>
                    </form>
                </div>

            </div>
        </section>

        ${this.sharedComponents.renderFooter()}
        `;
    }

    bindEvents(): void {
        this.sharedComponents.bindEvents();

        const tabLogin = document.getElementById('tab-login');
        const tabRegister = document.getElementById('tab-register');
        const loginForm = document.getElementById('login-form');
        const registerForm = document.getElementById('register-form');
        const linkRegister = document.getElementById('link-register');
        const linkLogin = document.getElementById('link-login');

        const switchToLogin = () => {
            if (loginForm && registerForm && tabLogin && tabRegister) {
                loginForm.classList.remove('hidden');
                loginForm.classList.add('block', 'fade-in');
                registerForm.classList.add('hidden');
                registerForm.classList.remove('block', 'fade-in');

                tabLogin.classList.add('border-black', 'text-black', 'font-bold');
                tabLogin.classList.remove('border-transparent', 'text-gray-400', 'font-medium');
                tabRegister.classList.add('border-transparent', 'text-gray-400', 'font-medium');
                tabRegister.classList.remove('border-black', 'text-black', 'font-bold');
            }
        };

        const switchToRegister = () => {
            if (loginForm && registerForm && tabLogin && tabRegister) {
                registerForm.classList.remove('hidden');
                registerForm.classList.add('block', 'fade-in');
                loginForm.classList.add('hidden');
                loginForm.classList.remove('block', 'fade-in');

                tabRegister.classList.add('border-black', 'text-black', 'font-bold');
                tabRegister.classList.remove('border-transparent', 'text-gray-400', 'font-medium');
                tabLogin.classList.add('border-transparent', 'text-gray-400', 'font-medium');
                tabLogin.classList.remove('border-black', 'text-black', 'font-bold');
            }
        };

        if (tabLogin) tabLogin.addEventListener('click', switchToLogin);
        if (tabRegister) tabRegister.addEventListener('click', switchToRegister);
        if (linkRegister) linkRegister.addEventListener('click', switchToRegister);
        if (linkLogin) linkLogin.addEventListener('click', switchToLogin);

        // Bind form submissions to dispatch Custom Events
        const formLogin = document.getElementById('form-login');
        if (formLogin) {
            formLogin.addEventListener('submit', (e) => {
                e.preventDefault();
                const email = (document.getElementById('login-email') as HTMLInputElement).value;
                const password = (document.getElementById('login-password') as HTMLInputElement).value;

                const event = new CustomEvent('login-submit', {
                    detail: { email, password }
                });
                document.dispatchEvent(event);
            });
        }

        const formRegister = document.getElementById('form-register');
        if (formRegister) {
            formRegister.addEventListener('submit', (e) => {
                e.preventDefault();
                const name = (document.getElementById('register-name') as HTMLInputElement).value;
                const email = (document.getElementById('register-email') as HTMLInputElement).value;
                const phone = (document.getElementById('register-phone') as HTMLInputElement).value;
                const password = (document.getElementById('register-password') as HTMLInputElement).value;
                const confirmPassword = (document.getElementById('register-confirm-password') as HTMLInputElement).value;

                const event = new CustomEvent('register-submit', {
                    detail: { name, email, phone, password, confirmPassword }
                });
                document.dispatchEvent(event);
            });
        }
    }
}
