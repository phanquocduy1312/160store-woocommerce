import { CartView } from "../views/CartView.js";
import { LocationService } from "../services/LocationService.js";
import { CategoryModel } from "../models/CategoryModel.js";
import { API_BASE_URL } from "../config.js";

export class CartController {
    private view: CartView;
    private locationService: LocationService;
    private categoryModel: CategoryModel;

    private provinces: any[] = [];
    private districts: any[] = [];
    private wards: any[] = [];

    private vouchers: any[] = [];
    private appliedVoucher: any = null;

    constructor() {
        this.view = new CartView();
        this.locationService = LocationService.getInstance();
        this.categoryModel = new CategoryModel();
    }

    async init(): Promise<void> {
        await Promise.all([
            this.fetchProvinces(),
            this.fetchVouchers(),
            this.categoryModel.fetchAllCategories()
        ]);
        this.render();
        this.bindEvents();
        this.updateVoucherUI();
    }

    render(): void {
        const cartData = localStorage.getItem('cart');
        const cartItems = cartData ? JSON.parse(cartData) : [];

        const userData = localStorage.getItem('user');
        const user = userData ? JSON.parse(userData) : null;
        const categories = this.categoryModel.getCategories();

        const app = document.getElementById('app');
        if (app) {
            app.innerHTML = this.view.render(cartItems, user, categories);
            this.view.bindEvents();
            this.fetchProvinces(); 
            this.bindVoucherEvents();
        }
    }

    bindEvents(): void {
        document.addEventListener('remove-cart-item', (e: any) => this.removeItem(e.detail));
        document.addEventListener('clear-cart', () => this.clearCart());
        document.addEventListener('place-order', () => this.placeOrder());

        document.addEventListener('province-changed', async (e: any) => {
            await this.fetchDistricts(e.detail.provinceId);
        });
        document.addEventListener('district-changed', async (e: any) => {
            await this.fetchWards(e.detail.districtId);
        });
        const addressSelect = document.getElementById('stored-address-select') as HTMLSelectElement;
        const btnNewAddress = document.getElementById('btn-new-address');
        if (addressSelect && btnNewAddress) {
            btnNewAddress.addEventListener('click', () => {
                addressSelect.value = "";

                (document.getElementById('billing-name') as HTMLInputElement).value = "";
                (document.getElementById('billing-email') as HTMLInputElement).value = "";
                (document.getElementById('billing-phone') as HTMLInputElement).value = "";
                (document.getElementById('billing-address') as HTMLInputElement).value = "";

                const p = document.getElementById('billing-province') as HTMLSelectElement;
                const d = document.getElementById('billing-district') as HTMLSelectElement;
                const w = document.getElementById('billing-ward') as HTMLSelectElement;

                if (p) { p.value = ""; p.disabled = false; }
                if (d) { d.innerHTML = '<option value="">Quận / Huyện</option>'; d.disabled = true; }
                if (w) { w.innerHTML = '<option value="">Phường / Xã</option>'; w.disabled = true; }
            });

            addressSelect.addEventListener('change', async () => {
                const selectedOption = addressSelect.options[addressSelect.selectedIndex];
                if (selectedOption.value !== "") {
                    let addressVal = selectedOption.dataset.address || '';
                    addressVal = addressVal.split(',')
                        .map(s => s.trim())
                        .filter(s => s && s.toLowerCase() !== 'undefined' && s.toLowerCase() !== 'null')
                        .join(', ');

                    const provinceId = selectedOption.dataset.provinceId;
                    if (provinceId) {
                        const parts = addressVal.split(',').map(s => s.trim());
                        if (parts.length >= 4) {
                            addressVal = parts.slice(0, parts.length - 3).join(', ');
                        }
                    } else {
                    }

                    (document.getElementById('billing-name') as HTMLInputElement).value = selectedOption.dataset.name || '';
                    (document.getElementById('billing-email') as HTMLInputElement).value = '';
                    (document.getElementById('billing-phone') as HTMLInputElement).value = selectedOption.dataset.phone || '';
                    (document.getElementById('billing-address') as HTMLInputElement).value = addressVal;

                    const districtId = selectedOption.dataset.districtId;
                    const wardId = selectedOption.dataset.wardId;

                    if (provinceId) {
                        const p = document.getElementById('billing-province') as HTMLSelectElement;
                        const d = document.getElementById('billing-district') as HTMLSelectElement;
                        const w = document.getElementById('billing-ward') as HTMLSelectElement;

                        const safeSetValue = (select: HTMLSelectElement, value: string) => {
                            select.value = value;
                            if (select.value === value) return true;
                            for (let i = 0; i < select.options.length; i++) {
                                if (select.options[i].value == value) { 
                                    select.selectedIndex = i;
                                    return true;
                                }
                            }
                            return false;
                        };

                        if (p) {
                            if (safeSetValue(p, provinceId)) {
                                p.disabled = true;
                                await this.fetchDistricts(provinceId);

                                if (d && districtId) {
                                    if (safeSetValue(d, districtId)) {
                                        d.disabled = true;
                                        await this.fetchWards(districtId);

                                        if (w && wardId) {
                                            if (safeSetValue(w, wardId)) {
                                                w.disabled = true;
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                } else {
                    btnNewAddress.click();
                }
            });
        }
    }

    bindVoucherEvents(): void {
        const btnApply = document.getElementById('btn-apply-voucher');
        if (btnApply) {
            btnApply.addEventListener('click', () => {
                const input = document.getElementById('voucher-input') as HTMLInputElement;
                if (input && input.value) {
                    this.applyVoucher(input.value);
                }
            });
        }

        const voucherList = document.getElementById('voucher-list');
        if (voucherList) {
            voucherList.addEventListener('click', (e) => {
                const target = e.target as HTMLElement;
                if (target.classList.contains('btn-use-voucher')) {
                    const code = target.dataset.code;
                    if (code) {
                        (document.getElementById('voucher-input') as HTMLInputElement).value = code;
                        this.applyVoucher(code);
                    }
                }
            });
        }
    }

    async fetchProvinces(): Promise<void> {
        this.provinces = await this.locationService.getProvinces();
        this.view.updateProvinces(this.provinces);
    }

    async fetchDistricts(provinceId: string): Promise<void> {
        this.districts = await this.locationService.getDistricts(provinceId);
        this.view.updateDistricts(this.districts);
    }

    async fetchWards(districtId: string): Promise<void> {
        this.wards = await this.locationService.getWards(districtId);
        this.view.updateWards(this.wards);
    }

    // --- Voucher Logic ---

    async fetchVouchers(): Promise<void> {
        try {
            const response = await fetch(`${API_BASE_URL}/api/voucher`);
            const data = await response.json();
            if (data.success) {
                this.vouchers = data.data;
                this.updateVoucherUI();
            }
        } catch (error) {
            console.error("Error fetching vouchers:", error);
        }
    }

    getCartTotal(): number {
        const cartData = localStorage.getItem('cart');
        const cartItems = cartData ? JSON.parse(cartData) : [];
        return cartItems.reduce((sum: number, item: any) => {
            const priceStr = String(item.price);
            const price = parseInt(priceStr.replace(/[^0-9]/g, '')) || 0;
            return sum + (price * (item.quantity || 1));
        }, 0);
    }

    updateVoucherUI(): void {
        const total = this.getCartTotal();
        this.view.renderVouchers(this.vouchers, total);

        // Re-calculate totals with applied voucher
        let discount = 0;
        if (this.appliedVoucher) {
            // Validate again in case cart changed
            if (total < this.appliedVoucher.minPrice) {
                this.appliedVoucher = null; // Remove invalid voucher
                this.view.showVoucherMessage("Voucher không còn khả dụng cho đơn hàng này", true);
            } else {
                if (this.appliedVoucher.discountType === 'percent') {
                    discount = Math.round(total * (this.appliedVoucher.discountValue / 100));
                } else {
                    discount = this.appliedVoucher.discountValue;
                }
                
                // Apply maxDiscount cap
                const maxDiscountCap = this.appliedVoucher.maxDiscount || this.appliedVoucher.maxPrice || 0;
                if (maxDiscountCap > 0 && discount > maxDiscountCap) {
                    discount = maxDiscountCap;
                }
            }
        }

        this.view.updateTotalDisplay(total, discount, total - discount);
    }

    async applyVoucher(code: string): Promise<void> {
        // Find local first
        const voucher = this.vouchers.find(v => v.code.toLowerCase() === code.toLowerCase());

        if (!voucher) {
            // Optional: Call API to check if it's a hidden voucher
            try {
                const response = await fetch(`${API_BASE_URL}/api/voucher/code/${code}`);
                const data = await response.json();
                if (data.success) {
                    this.validateAndApply(data.data);
                } else {
                    this.view.showVoucherMessage("Mã voucher không tồn tại", true);
                }
            } catch (err) {
                this.view.showVoucherMessage("Lỗi kiểm tra voucher", true);
            }
        } else {
            this.validateAndApply(voucher);
        }
    }

    validateAndApply(voucher: any): void {
        const total = this.getCartTotal();

        // Check minimum order value
        if (total < voucher.minPrice) {
            this.view.showVoucherMessage(`Đơn hàng phải từ ${voucher.minPrice.toLocaleString('vi-VN')}đ`, true);
            return;
        }

        // Calculate discount
        let discount = 0;
        if (voucher.discountType === 'percent') {
            discount = Math.round(total * (voucher.discountValue / 100));
        } else {
            discount = voucher.discountValue;
        }

        // Apply maxDiscount cap (support both maxDiscount and old maxPrice field)
        const maxDiscountCap = voucher.maxDiscount || voucher.maxPrice || 0;
        if (maxDiscountCap > 0 && discount > maxDiscountCap) {
            discount = maxDiscountCap;
        }

        // Ensure discount doesn't exceed order total
        if (discount >= total) {
            this.view.showVoucherMessage("Giá trị giảm giá không được lớn hơn tổng đơn hàng", true);
            return;
        }

        this.appliedVoucher = voucher;
        this.view.showVoucherMessage("Áp dụng mã giảm giá thành công!");
        this.updateVoucherUI();
    }

    async placeOrder(): Promise<void> {
        const billingInfo = this.view.getBillingInfo();
        const cartData = localStorage.getItem('cart');
        const cartItems = cartData ? JSON.parse(cartData) : [];

        if (cartItems.length === 0) {
            // @ts-ignore
            Swal.fire({ icon: 'error', title: 'Giỏ hàng trống', text: 'Vui lòng thêm sản phẩm!', confirmButtonColor: '#000' });
            return;
        }

        const hasManualLocation = billingInfo.provinceId && billingInfo.districtId && billingInfo.wardId;
        const hasFullAddress = billingInfo.address && billingInfo.address.length > 10;

        // Validate required fields
        if (!billingInfo.name || !billingInfo.email || !billingInfo.phone || (!hasManualLocation && !hasFullAddress)) {
            // @ts-ignore
            Swal.fire({ icon: 'warning', title: 'Thiếu thông tin', text: 'Vui lòng điền đầy đủ thông tin giao hàng (bao gồm email)!', confirmButtonColor: '#000' });
            return;
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(billingInfo.email)) {
            // @ts-ignore
            Swal.fire({ icon: 'warning', title: 'Email không hợp lệ', text: 'Vui lòng nhập địa chỉ email đúng định dạng!', confirmButtonColor: '#000' });
            return;
        }

        let finalAddress = billingInfo.address;
        if (hasManualLocation) {
            // Use names from View directly - robust against data availability issues
            const p = billingInfo.provinceName || '';
            const d = billingInfo.districtName || '';
            const w = billingInfo.wardName || '';

            // Filter out default placeholder text if somehow selected
            const validP = p && !p.includes('Tỉnh / Thành');
            const validD = d && !d.includes('Quận / Huyện');
            const validW = w && !w.includes('Phường / Xã');

            if (validP && validD && validW) {
                finalAddress = `${billingInfo.address}, ${w}, ${d}, ${p}`;
            }
        }

        // Final Sanitize of Address before order (Nuclear option for dirty data)
        const parts = finalAddress.split(',');
        finalAddress = parts
            .map(p => p.trim())
            .filter(p => p && p.toLowerCase() !== 'undefined' && p.toLowerCase() !== 'null')
            .join(', '); // Re-join with clean spacing

        // Final trim just in case
        finalAddress = finalAddress.replace(/^,/, '').replace(/,$/, '').trim();

        const subtotal = this.getCartTotal();
        let discount = 0;
        if (this.appliedVoucher) {
            if (this.appliedVoucher.discountType === 'percent') {
                discount = Math.round(subtotal * (this.appliedVoucher.discountValue / 100));
            } else {
                discount = this.appliedVoucher.discountValue;
            }
            
            // Apply maxDiscount cap
            const maxDiscountCap = this.appliedVoucher.maxDiscount || this.appliedVoucher.maxPrice || 0;
            if (maxDiscountCap > 0 && discount > maxDiscountCap) {
                discount = maxDiscountCap;
            }
        }
        const total = subtotal - discount; // Shipping 0 for now in logic (backend handles logic too)

        // @ts-ignore
        const result = await Swal.fire({
            title: 'Xác nhận đặt hàng?',
            html: `
                <div class="text-left text-sm">
                    <p><strong>Người nhận:</strong> ${billingInfo.name}</p>
                    <p><strong>Địa chỉ:</strong> ${finalAddress}</p>
                    <p><strong>Tạm tính:</strong> ${subtotal.toLocaleString('vi-VN')}đ</p>
                    ${discount > 0 ? `<p class="text-green-600"><strong>Giảm giá:</strong> -${discount.toLocaleString('vi-VN')}đ</p>` : ''}
                    <p class="text-[16px] mt-2"><strong>Tổng tiền:</strong> ${total.toLocaleString('vi-VN')}đ</p>
                    <p><strong>Thanh toán:</strong> ${billingInfo.paymentMethod}</p>
                    ${billingInfo.note ? `<p><strong>Ghi chú:</strong> ${billingInfo.note}</p>` : ''}
                </div>
            `,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#000',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Đặt hàng ngay',
            cancelButtonText: 'Hủy'
        });

        if (result.isConfirmed) {
            // @ts-ignore
            Swal.fire({ title: 'Đang xử lý...', didOpen: () => { Swal.showLoading(); } });

            try {
                const orderPayload = {
                    items: cartItems.map((item: any) => ({
                        product: item.id,
                        quantity: item.quantity,
                        variant: { color: item.color },
                        size: item.size,
                        productName: item.name
                    })),
                    shippingAddress: {
                        recipientName: billingInfo.name,
                        phone: billingInfo.phone,
                        address: finalAddress
                    },
                    customerEmail: billingInfo.email, // Thêm email vào payload
                    paymentMethod: billingInfo.paymentMethod,
                    shippingMethod: 'standard',
                    note: billingInfo.note, // Add Note
                    userId: localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')!)._id : null,
                    // Pass Voucher ID
                    voucherId: this.appliedVoucher ? this.appliedVoucher._id : null
                };

                const token = localStorage.getItem('token');
                const headers: any = { 'Content-Type': 'application/json' };
                if (token) headers['Authorization'] = `Bearer ${token}`;

                const response = await fetch(`${API_BASE_URL}/api/order`, {
                    method: 'POST',
                    headers: headers,
                    body: JSON.stringify(orderPayload)
                });

                const data = await response.json();

                if (response.ok && data.success) {
                    // @ts-ignore
                    await Swal.fire({ icon: 'success', title: 'Thành công!', text: 'Đơn hàng của bạn đã được tạo.', confirmButtonColor: '#000' });
                    this.clearCart(false);
                    window.location.href = `?view=order-success&orderId=${data.data.orderNumber}`;
                } else {
                    throw new Error(data.message || 'Có lỗi xảy ra');
                }

            } catch (error: any) {
                // @ts-ignore
                Swal.fire({ icon: 'error', title: 'Lỗi', text: error.message, confirmButtonColor: '#000' });
            }
        }
    }

    calculateTotal(cartItems: any[]): string {
        const total = cartItems.reduce((sum: number, item: any) => {
            const priceStr = String(item.price);
            const price = parseInt(priceStr.replace(/[^0-9]/g, '')) || 0;
            return sum + (price * (item.quantity || 1));
        }, 0);
        return total.toLocaleString('vi-VN');
    }

    removeItem(detail: { id: string, color: string, size: string }): void {
        let cartData = localStorage.getItem('cart');
        if (cartData) {
            let cartItems = JSON.parse(cartData);
            const newCartItems = cartItems.filter((item: any) => {
                const itemId = item.productId || item.id;
                return !(itemId === detail.id && (item.color || '') === detail.color && (item.size || '') === detail.size);
            });
            localStorage.setItem('cart', JSON.stringify(newCartItems));
            this.render();
            // Re-update UI for vouchers since total changed
            this.updateVoucherUI();
            window.dispatchEvent(new Event('storage'));
        }
    }

    clearCart(redirect: boolean = true): void {
        localStorage.removeItem('cart');
        this.render();
        window.dispatchEvent(new Event('storage'));
        if (redirect) window.location.href = '/';
    }
}
