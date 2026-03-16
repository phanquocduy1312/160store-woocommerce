import { SharedComponents } from "./SharedComponents.js";

export class OrderLookupView {
    private sharedComponents: SharedComponents;

    constructor() {
        this.sharedComponents = new SharedComponents();
    }

    render(): string {
        const header = this.sharedComponents.renderHeader();
        const footer = this.sharedComponents.renderFooter();

        return `
            ${header}
            <div class="w-full min-h-screen pb-24 mt-[155px] bg-[#f9f9f9] text-[#1a1a1a] font-sans">
                <div class="w-full max-w-[600px] mx-auto px-4 pt-16">
                    <div class="text-center mb-10">
                        <h1 class="text-[28px] font-extrabold text-black uppercase tracking-tight mb-3">Tra cứu đơn hàng</h1>
                        <p class="text-[14px] text-gray-500">Kiểm tra trạng thái và thông tin đơn hàng của bạn</p>
                    </div>

                    <div class="bg-white p-8 rounded-[2px] shadow-[0_4px_30px_rgba(0,0,0,0.03)] border border-gray-100">
                        <form id="lookup-form" class="space-y-6">
                            <div class="space-y-2">
                                <label class="text-[13px] font-bold text-gray-700 uppercase">Mã đơn hàng</label>
                                <input type="text" name="orderNumber" placeholder="Ví dụ: ORD12345678" class="w-full h-12 px-4 border border-gray-300 rounded-[2px] text-[15px] outline-none focus:border-black transition-colors" required>
                            </div>
                            <!-- Phone number might be good for verification, purely by ID is okay but less secure if predictable -->
                            <button type="submit" class="w-full bg-black text-white h-12 text-[14px] font-bold uppercase rounded-[2px] hover:bg-gray-800 transition-all shadow-lg">
                                Tra cứu
                            </button>
                        </form>
                    </div>

                    <div id="lookup-result" class="mt-8 hidden">
                        <!-- Result injected here -->
                    </div>
                </div>
            </div>
            ${footer}
        `;
    }

    renderResult(order: any): string {
        const statusColors: any = {
            'pending': 'bg-yellow-100 text-yellow-800 border-yellow-200',
            'confirmed': 'bg-blue-100 text-blue-800 border-blue-200',
            'processing': 'bg-purple-100 text-purple-800 border-purple-200',
            'shipping': 'bg-indigo-100 text-indigo-800 border-indigo-200',
            'delivered': 'bg-green-100 text-green-800 border-green-200',
            'cancelled': 'bg-red-100 text-red-800 border-red-200'
        };
        const statusClass = statusColors[order.orderStatus] || 'bg-gray-100 text-gray-800';

        return `
            <div class="bg-white p-6 rounded-[2px] shadow-sm border border-gray-100 relative overflow-hidden">
                <div class="absolute top-0 left-0 w-1 h-full bg-black"></div>
                
                <div class="flex justify-between items-start mb-6 border-b border-gray-100 pb-4">
                    <div>
                        <h3 class="text-[18px] font-bold text-black uppercase">Đơn hàng #${order.orderNumber}</h3>
                         <p class="text-[13px] text-gray-500 mt-1">Ngày đặt: ${new Date(order.createdAt).toLocaleDateString('vi-VN')}</p>
                    </div>
                    <span class="${statusClass} text-[11px] font-bold px-3 py-1 rounded uppercase tracking-wide border">
                        ${order.orderStatus}
                    </span>
                </div>

                <div class="space-y-4 mb-6">
                    ${order.items.map((item: any) => `
                        <div class="flex gap-4">
                            <div class="w-14 h-14 border border-gray-100 rounded-[2px] overflow-hidden flex-shrink-0">
                                ${item.variant && item.variant.image ?
                `<img src="${item.variant.image}" alt="${item.productName}" class="w-full h-full object-cover">` :
                `<div class="w-full h-full bg-gray-100 flex items-center justify-center text-xs text-gray-400">IMG</div>`
            }
                            </div>
                            <div class="flex-1">
                                <h4 class="text-[13px] font-bold text-black line-clamp-1">${item.productName}</h4>
                                <div class="text-[12px] text-gray-500 mt-0.5">
                                    ${item.variant?.color ? `Màu: ${item.variant.color}` : ''} | Size: ${item.size} | SL: ${item.quantity}
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>

                <div class="flex justify-between items-center text-[14px] pt-4 border-t border-gray-100">
                    <span class="font-bold text-gray-600">Tổng thanh toán</span>
                    <span class="font-extrabold text-[18px] text-red-600">${order.total.toLocaleString('vi-VN')}đ</span>
                </div>
            </div>
        `;
    }

    bindEvents(): void {
        this.sharedComponents.bindEvents();

        const form = document.getElementById('lookup-form');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const formData = new FormData(form as HTMLFormElement);
                const orderNumber = formData.get('orderNumber');

                document.dispatchEvent(new CustomEvent('lookup-order', { detail: { orderNumber } }));
            });
        }
    }
}
