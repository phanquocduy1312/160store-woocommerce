import { AdminOrderView } from "../../views/admin/AdminOrderView.js";
import { AdminBaseView } from "../../views/admin/AdminBaseView.js";
import { OrderModel, Order } from "../../models/OrderModel.js";

export class AdminOrderController {
    private view: AdminOrderView;
    private baseLayout: AdminBaseView;
    private model: OrderModel;
    private orders: Order[] = [];
    private currentPage: number = 1;
    private totalPages: number = 1;
    private itemsPerPage: number = 10; // Change default to 10
    private statusCounts: any = null; // Store status counts
    private currentStatusFilter: string | undefined = undefined; // Store current filter

    constructor() {
        this.view = new AdminOrderView();
        this.baseLayout = new AdminBaseView();
        this.model = new OrderModel();
    }

    async init(): Promise<void> {
        await Promise.all([
            this.fetchOrders(),
            this.fetchStatusCounts()
        ]);
        this.bindEvents();
    }

    async fetchOrders(): Promise<void> {
        const result = await this.model.getAllOrders(this.currentPage, this.itemsPerPage, this.currentStatusFilter);
        this.orders = result.data;
        this.totalPages = result.totalPages;
    }

    async fetchStatusCounts(): Promise<void> {
        this.statusCounts = await this.model.getStatistics();
    }

    render(): string {
        const content = this.view.render(this.orders, this.totalPages, this.currentPage, this.statusCounts, this.currentStatusFilter);
        return this.baseLayout.render(content, 'orders');
    }

    private refreshContent(): void {
        const app = document.getElementById('app');
        if (app) {
            app.innerHTML = this.render();
            
            // Restore items per page selection
            const itemsPerPageSelect = document.getElementById('itemsPerPage') as HTMLSelectElement;
            if (itemsPerPageSelect) {
                itemsPerPageSelect.value = this.itemsPerPage.toString();
            }
            
            // Re-bind all events after content refresh
            this.bindEvents();
        }
    }

    bindEvents(): void {
        this.baseLayout.bindEvents();

        // 1. Pagination
        (window as any).changeOrderPage = async (page: number) => {
            if (page > 0 && page <= this.totalPages) {
                this.currentPage = page;
                await this.fetchOrders(); // Just fetch, don't call init
                this.refreshContent();
            }
        };

        // Items per page change
        const itemsPerPageSelect = document.getElementById('itemsPerPage');
        if (itemsPerPageSelect) {
            itemsPerPageSelect.addEventListener('change', async (e) => {
                const target = e.target as HTMLSelectElement;
                this.itemsPerPage = parseInt(target.value);
                this.currentPage = 1; // Reset to first page
                await this.fetchOrders();
                this.refreshContent();
            });
        }

        // 2. Status Change
        (window as any).updateOrderStatus = async (id: string, status: string) => {
            console.log('updateOrderStatus called:', id, status);
            
            (window as any).Swal.fire({
                title: 'Đang cập nhật...',
                didOpen: () => {
                    (window as any).Swal.showLoading();
                }
            });

            const result = await this.model.updateOrderStatus(id, status);
            console.log('Update result:', result);

            if (result.success) {
                (window as any).Swal.fire({
                    icon: 'success',
                    title: 'Thành công',
                    text: 'Cập nhật trạng thái đơn hàng thành công',
                    timer: 1500,
                    showConfirmButton: false
                });
                
                // Refresh orders list
                await this.fetchOrders();
                this.refreshContent();
                
                // Close modal
                this.toggleDetailModal(false);
            } else {
                (window as any).Swal.fire({
                    icon: 'error',
                    title: 'Lỗi',
                    text: result.message || 'Không thể cập nhật trạng thái',
                });
            }
        };

        // 3. View Details
        (window as any).viewOrderDetails = (id: string) => {
            const order = this.orders.find(o => String(o._id) === String(id));
            if (order) {
                this.openDetailModal(order);
            }
        };

        // 4. Print Invoice
        (window as any).printOrderInvoice = (id: string) => {
            const order = this.orders.find(o => String(o._id) === String(id));
            if (!order) return;

            const printWindow = window.open('', '_blank');
            if (!printWindow) return;

            const total = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(order.total);
            const subtotal = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(order.subtotal);
            const shipping = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(order.shippingFee);
            const discount = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(order.discount);

            const itemsRows = order.items.map(item => `
                <tr>
                    <td style="padding: 8px; border-bottom: 1px solid #ddd;">${item.productName} <br> <small>${item.variant.color} / ${item.size}</small></td>
                    <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: center;">${item.quantity}</td>
                    <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: right;">${new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.price)}</td>
                    <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: right;">${new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.price * item.quantity)}</td>
                </tr>
            `).join('');

            printWindow.document.write(`
                <html>
                <head>
                    <title>Hóa đơn #${order.orderNumber}</title>
                    <style>
                        body { font-family: 'Times New Roman', Times, serif; padding: 20px; max-width: 800px; mx-auto; }
                        .header { text-align: center; margin-bottom: 30px; }
                        .store-name { font-size: 24px; font-weight: bold; text-transform: uppercase; }
                        .invoice-title { font-size: 20px; font-weight: bold; margin-top: 10px; }
                        .info { margin-bottom: 20px; }
                        table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
                        th { text-align: left; border-bottom: 2px solid #000; padding: 10px 5px; }
                        .totals { text-align: right; }
                        .totals p { margin: 5px 0; }
                        .total-final { font-size: 18px; font-weight: bold; border-top: 1px solid #000; padding-top: 10px; margin-top: 10px; }
                        .footer { text-align: center; margin-top: 50px; font-style: italic; font-size: 14px; }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <div class="store-name">160STORE</div>
                        <div>Địa chỉ Store: 123 Đường ABC, Quận XYZ, TP.HCM</div>
                        <div>Hotline: 1900 1234</div>
                        <div class="invoice-title">HÓA ĐƠN BÁN HÀNG</div>
                        <div>Mã đơn: #${order.orderNumber}</div>
                        <div>Ngày: ${new Date(order.createdAt).toLocaleString('vi-VN')}</div>
                    </div>

                    <div class="info">
                        <p><strong>Khách hàng:</strong> ${order.shippingAddress.recipientName}</p>
                        <p><strong>Số điện thoại:</strong> ${order.shippingAddress.phone}</p>
                        <p><strong>Địa chỉ:</strong> ${order.shippingAddress.address}</p>
                    </div>

                    <table>
                        <thead>
                            <tr>
                                <th>Sản phẩm</th>
                                <th style="text-align: center; width: 50px;">SL</th>
                                <th style="text-align: right;">Đơn giá</th>
                                <th style="text-align: right;">Thành tiền</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${itemsRows}
                        </tbody>
                    </table>

                    <div class="totals">
                        <p>Tạm tính: ${subtotal}</p>
                        <p>Phí vận chuyển: ${shipping}</p>
                        ${order.discount > 0 ? `<p>Giảm giá: -${discount}</p>` : ''}
                        <div class="total-final">TỔNG CỘNG: ${total}</div>
                    </div>

                    <div class="footer">
                        <p>Cảm ơn quý khách đã mua hàng!</p>
                    </div>

                    <script>
                        window.onload = function() { window.print(); }
                    </script>
                </body>
                </html>
            `);
            printWindow.document.close();
        };

        const closeDetail = () => this.toggleDetailModal(false);
        document.getElementById('closeDetailOverlay')?.addEventListener('click', closeDetail);

        // 5. Status Filter Cards
        const statusCards = document.querySelectorAll('[data-status-filter]');
        statusCards.forEach(card => {
            card.addEventListener('click', async () => {
                const status = card.getAttribute('data-status-filter');
                
                // Toggle filter: if clicking same status, clear filter
                if (this.currentStatusFilter === status) {
                    this.currentStatusFilter = undefined;
                } else {
                    this.currentStatusFilter = status === 'all' ? undefined : status;
                }
                
                this.currentPage = 1; // Reset to first page
                await this.fetchOrders();
                this.refreshContent();
            });
        });
    }

    private toggleDetailModal(show: boolean): void {
        const modal = document.getElementById('orderDetailModal');
        if (modal) {
            if (show) {
                modal.classList.remove('hidden');
                document.body.style.overflow = 'hidden';
            } else {
                modal.classList.add('hidden');
                document.body.style.overflow = '';
            }
        }
    }

    private openDetailModal(order: Order): void {
        const contentDiv = document.getElementById('orderDetailContent');
        if (contentDiv) {
            contentDiv.innerHTML = this.view.renderDetail(order);

            // Bind close button inside the generated content
            document.getElementById('closeDetailBtn')?.addEventListener('click', () => {
                this.toggleDetailModal(false);
            });
        }
        this.toggleDetailModal(true);
    }
}
