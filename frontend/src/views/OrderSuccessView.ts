import { SharedComponents } from "./SharedComponents.js";

export class OrderSuccessView {
    private sharedComponents: SharedComponents;

    constructor() {
        this.sharedComponents = new SharedComponents();
    }

    render(): string {
        const orderId = new URLSearchParams(window.location.search).get('orderId') || 'Unknown';

        return `
        <div class="w-full h-auto fixed top-0 left-0 z-[1000] bg-white shadow-sm font-sans">
            ${this.sharedComponents.renderHeader()}
        </div>

        <section class="w-full bg-white font-sans text-[#333] min-h-screen pt-[180px] pb-10 flex flex-col items-center justify-center">
            
            <div class="text-center max-w-lg px-4">
                <div class="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-10 w-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                    </svg>
                </div>

                <h1 class="text-2xl font-bold mb-2">Đặt hàng thành công!</h1>
                <p class="text-gray-500 mb-6">Cảm ơn bạn đã mua sắm tại 160Store. Đơn hàng của bạn đã được tiếp nhận và đang xử lý.</p>

                <div class="bg-gray-50 p-4 rounded-lg mb-8 text-left border border-gray-100">
                    <p class="text-sm text-gray-500 mb-1">Mã đơn hàng:</p>
                    <p class="text-lg font-bold text-black tracking-wide">${orderId}</p>
                </div>

                <div class="flex flex-col gap-3">
                    <a href="?view=products" class="bg-black text-white h-12 flex items-center justify-center px-8 rounded-[2px] font-bold uppercase hover:bg-gray-800 transition-colors">
                        Tiếp tục mua sắm
                    </a>
                    <a href="/" class="text-sm text-gray-500 hover:text-black underline">
                        Trở về trang chủ
                    </a>
                </div>
            </div>

        </section>

        ${this.sharedComponents.renderFooter()}
        `;
    }

    bindEvents(): void {
        this.sharedComponents.bindEvents();
    }
}
