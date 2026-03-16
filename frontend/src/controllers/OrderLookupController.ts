import { OrderLookupView } from "../views/OrderLookupView.js";
import { API_BASE_URL } from "../config.js";

declare const Swal: any;

export class OrderLookupController {
    private view: OrderLookupView;

    constructor() {
        this.view = new OrderLookupView();
    }

    init(): void {
        const app = document.getElementById('app');
        if (app) {
            app.innerHTML = this.view.render();
            this.view.bindEvents();
            this.bindEvents();
            const urlParams = new URLSearchParams(window.location.search);
            const orderId = urlParams.get('id');
            if (orderId) {
                const input = document.querySelector('input[name="orderNumber"]') as HTMLInputElement;
                if (input) input.value = orderId;
                this.handleLookup(orderId);
            }
        }
    }

    bindEvents(): void {
        document.addEventListener('lookup-order', (e: any) => {
            this.handleLookup(e.detail.orderNumber);
        });
    }

    async handleLookup(orderNumber: string): Promise<void> {
        if (!orderNumber) return;

        // Loading
        Swal.fire({ title: 'Đang tra cứu...', didOpen: () => { Swal.showLoading(); } });

        try {
            const response = await fetch(`${API_BASE_URL}/api/order/lookup/${orderNumber}`);
            const result = await response.json();

            Swal.close();

            if (response.ok && result.success) {
                const resultContainer = document.getElementById('lookup-result');
                if (resultContainer) {
                    resultContainer.innerHTML = this.view.renderResult(result.data);
                    resultContainer.classList.remove('hidden');
                    resultContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Không tìm thấy',
                    text: result.message || 'Không tìm thấy đơn hàng với mã này'
                });
            }

        } catch (error) {
            Swal.fire({ icon: 'error', title: 'Lỗi', text: 'Có lỗi xảy ra khi tra cứu' });
        }
    }
}
