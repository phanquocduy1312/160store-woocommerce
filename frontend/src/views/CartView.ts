import { SharedComponents } from "./SharedComponents.js";

export class CartView {
    private sharedComponents: SharedComponents;

    constructor() {
        this.sharedComponents = new SharedComponents();
    }

    render(cartItems: any[], user: any = null, categories: any[] = []): string {
        const totalAmount = cartItems.reduce((sum, item) => {
           
            const priceStr = String(item.price);
            const price = parseInt(priceStr.replace(/[^0-9]/g, '')) || 0;
            return sum + (price * (item.quantity || 1));
        }, 0);

        const cartHtml = cartItems.length > 0
            ? cartItems.map(item => `
                <div class="flex gap-3 mb-4">
                    <div class="w-16 h-16 border border-gray-200 rounded-[2px] overflow-hidden flex-shrink-0 relative">
                        <img src="${item.image}" class="w-full h-full object-cover">
                        <span class="absolute top-0 right-0 bg-gray-500 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full -mt-2 -mr-2 shadow-sm">${item.quantity}</span>
                    </div>
                    <div class="flex-1">
                        <h3 class="text-[13px] font-bold line-clamp-2">${item.name}</h3>
                        <p class="text-[12px] text-gray-500 mt-1">
                            ${item.color ? `Màu: ${item.color}` : ''} 
                            ${item.size ? `/ Size: ${item.size}` : ''}
                        </p>
                    </div>
                    <div class="text-[13px] font-bold">${item.price}</div>
                    <button class="remove-item text-gray-400 hover:text-red-500 text-xs ml-2 self-start" data-id="${item.productId || item.id}" data-color="${item.color || ''}" data-size="${item.size || ''}">
                        ✕
                    </button>
                </div>
            `).join('')
            : '<div class="text-center text-gray-500 py-4">Giỏ hàng trống</div>';

        const formattedTotal = totalAmount.toLocaleString('vi-VN') + 'đ';

        // Address Selector Options
        let addressOptions = '<option value="">-- Chọn địa chỉ có sẵn --</option>';
        if (user && user.addresses && user.addresses.length > 0) {
            addressOptions += user.addresses.map((addr: any, index: number) =>
                `<option value="${index}" 
                    data-name="${addr.recipientName || addr.recipient_name || ''}" 
                    data-phone="${addr.phone || ''}" 
                    data-address="${addr.address || ''}"
                    data-province-id="${addr.provinceId || addr.province_id || ''}"
                    data-district-id="${addr.districtId || addr.district_id || ''}"
                    data-ward-id="${addr.wardId || addr.ward_id || ''}">
                    ${addr.recipientName || addr.recipient_name} - ${addr.phone} - ${addr.address} ${addr.isDefault ? '(Mặc định)' : ''}
                </option>`
            ).join('');
        }

        const addressSelectorHtml = (user && user.addresses && user.addresses.length > 0) ? `
            <div class="mb-4">
                <label class="text-[12px] font-bold uppercase block mb-2">Chọn từ sổ địa chỉ</label>
                <div class="relative">
                    <select id="stored-address-select" class="w-full border border-gray-300 p-2 rounded-[2px] outline-none focus:border-black text-[13px] bg-white appearance-none cursor-pointer">
                        ${addressOptions}
                    </select>
                    <div class="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                        <i class="fas fa-chevron-down text-xs text-gray-400"></i>
                    </div>
                </div>
            </div>
            <div class="flex items-center my-4 cursor-pointer group" id="btn-new-address">
                <div class="flex-1 border-t border-gray-200 group-hover:border-gray-400 transition-colors"></div>
                <span class="px-3 text-[11px] text-gray-400 uppercase group-hover:text-black transition-colors">Hoặc nhập địa chỉ mới</span>
                <div class="flex-1 border-t border-gray-200 group-hover:border-gray-400 transition-colors"></div>
            </div>
        ` : '';

        // Reuse the layout from checkout.html but injected into our render structure
        return `
        <div class="w-full h-auto fixed top-0 left-0 z-[1000] bg-white shadow-sm font-sans">
            ${this.sharedComponents.renderHeader(categories)}
        </div>

        <section class="w-full bg-[#f9f9f9] font-sans text-[#333] min-h-screen pb-10 mt-[155px]">
            <style>
                .custom-radio:checked + div { border-color: black; background-color: #fafafa; }
                .custom-radio:checked + div .radio-dot { border-color: black; background-color: black; }
                .custom-radio:checked + div .radio-dot::after { content: ''; display: block; width: 6px; height: 6px; background: white; border-radius: 50%; }
                .bank-transfer-radio:checked ~ .bank-info { display: block; animation: slideDown 0.3s ease-out; }
                @keyframes slideDown { from { opacity: 0; transform: translateY(-5px); } to { opacity: 1; transform: translateY(0); } }
            </style>

            <div class="w-full max-w-[1200px] mx-auto px-4 py-8">
                
                <div class="flex items-center text-[13px] text-gray-500 mb-6">
                    <a href="/" class="hover:text-black">Trang chủ</a>
                    <span class="mx-2">/</span>
                    <span class="text-black font-bold">Giỏ hàng & Thanh toán</span>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">

                    <!-- LEFT COLUMN: Checkout Info (Static mostly for now as per markup) -->
                    <div class="lg:col-span-7">
                        
                        <div class="bg-white border border-gray-200 rounded-[2px] p-5 mb-6 shadow-sm">
                            <h2 class="text-[16px] font-bold mb-4 uppercase tracking-wide">Thông tin nhận hàng</h2>
                            
                            <!-- Address Selector -->
                            ${addressSelectorHtml}

                            <div class="text-[14px] space-y-3">
                                <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    <input type="text" id="billing-name" placeholder="Họ và tên *" class="w-full border border-gray-300 p-2 rounded-[2px] outline-none focus:border-black text-[13px]">
                                    <input type="text" id="billing-phone" placeholder="Số điện thoại *" class="w-full border border-gray-300 p-2 rounded-[2px] outline-none focus:border-black text-[13px]">
                                </div>
                                
                                <input type="email" id="billing-email" placeholder="Email (để nhận thông báo đơn hàng) *" class="w-full border border-gray-300 p-2 rounded-[2px] outline-none focus:border-black text-[13px]">
                                
                                <input type="text" id="billing-address" placeholder="Địa chỉ (Số nhà, Đường) *" class="w-full border border-gray-300 p-2 rounded-[2px] outline-none focus:border-black text-[13px]">
                                
                                <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    <select id="billing-province" class="w-full border border-gray-300 p-2 rounded-[2px] outline-none focus:border-black text-[13px] bg-white">
                                        <option value="">Tỉnh / Thành</option>
                                    </select>
                                    <select id="billing-district" class="w-full border border-gray-300 p-2 rounded-[2px] outline-none focus:border-black text-[13px] bg-white" disabled>
                                        <option value="">Quận / Huyện</option>
                                    </select>
                                    <select id="billing-ward" class="w-full border border-gray-300 p-2 rounded-[2px] outline-none focus:border-black text-[13px] bg-white" disabled>
                                        <option value="">Phường / Xã</option>
                                    </select>
                                </div>
                                
                                <textarea id="billing-note" placeholder="Ghi chú đơn hàng (Ví dụ: Giao giờ hành chính...)" class="w-full border border-gray-300 p-2 rounded-[2px] outline-none focus:border-black text-[13px] h-20 resize-none"></textarea>
                            </div>
                        </div>

                        <div class="bg-white border border-gray-200 rounded-[2px] p-5 mb-6 shadow-sm">
                            <h2 class="text-[16px] font-bold mb-4 uppercase tracking-wide">Phương thức vận chuyển</h2>
                            <div class="space-y-3">
                                <label class="block cursor-pointer select-none">
                                    <input type="radio" name="shipping_method" class="custom-radio hidden" checked>
                                    <div class="border border-black rounded-[2px] p-4 flex items-center justify-between transition-all">
                                        <div class="flex items-center">
                                            <span class="radio-dot w-4 h-4 border border-gray-400 rounded-full mr-3 flex items-center justify-center bg-white"></span>
                                            <div>
                                                <span class="font-bold text-[14px] block">Giao hàng tiêu chuẩn</span>
                                                <span class="text-[12px] text-gray-500">Nhận hàng sau 2-4 ngày</span>
                                            </div>
                                        </div>
                                        <span class="font-bold text-[14px]">Miễn phí</span>
                                    </div>
                                </label>
                            </div>
                        </div>

                        <div class="bg-white border border-gray-200 rounded-[2px] p-5 mb-6 shadow-sm">
                            <h2 class="text-[16px] font-bold mb-4 uppercase tracking-wide">Phương thức thanh toán</h2>
                            <div class="space-y-3">
                                
                                <label class="block cursor-pointer select-none">
                                    <input type="radio" value="cod" name="payment_method" class="custom-radio hidden" checked>
                                    <div class="border border-black rounded-[2px] p-4 transition-all">
                                        <div class="flex items-center">
                                            <span class="radio-dot w-4 h-4 border border-gray-400 rounded-full mr-3 flex items-center justify-center bg-white"></span>
                                            <span class="border border-black p-[2px] rounded-[2px] mr-2">
                                                <span class="bg-black text-white text-[9px] font-bold px-1 block">COD</span>
                                            </span>
                                            <span class="font-medium text-[14px]">Thanh toán khi nhận hàng (COD)</span>
                                        </div>
                                    </div>
                                </label>

                                <label class="block cursor-pointer select-none relative">
                                    <input type="radio" value="vnpay" name="payment_method" class="custom-radio bank-transfer-radio hidden">
                                    <div class="border border-gray-200 rounded-[2px] p-4 transition-all hover:bg-gray-50">
                                        <div class="flex items-center">
                                            <span class="radio-dot w-4 h-4 border border-gray-400 rounded-full mr-3 flex items-center justify-center bg-white"></span>
                                            <span class="font-medium text-[14px]">Chuyển khoản ngân hàng (QR Code)</span>
                                        </div>
                                    </div>
                                    <div class="bank-info hidden mt-3 ml-0 border-t border-gray-100 pt-3">
                                        <div class="bg-blue-50 border border-blue-100 p-4 rounded-[2px] text-center">
                                            <p class="text-[13px] text-blue-800 mb-3 font-medium">Vui lòng quét mã QR để thanh toán</p>
                                            <div class="w-40 h-40 bg-white mx-auto border border-gray-200 p-2 mb-2">
                                                <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=ExamplePayment" alt="QR Code" class="w-full h-full object-contain">
                                            </div>
                                        </div>
                                    </div>
                                </label>
                            </div>
                        </div>

                    </div>

                    <!-- RIGHT COLUMN: Order Summary (Dynamic) -->
                    <div class="lg:col-span-5">
                        <div class="bg-white border border-gray-200 rounded-[2px] p-6 shadow-sm sticky top-[170px]">
                            <h2 class="text-[16px] font-bold mb-5 uppercase border-b border-gray-100 pb-3">Đơn hàng (${cartItems.length} sản phẩm)</h2>
                            
                            <div class="space-y-4 mb-6 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                                ${cartHtml}
                            </div>

                            <div class="mb-4">
                                <div class="flex gap-2">
                                    <input type="text" id="voucher-input" placeholder="Mã giảm giá" class="flex-1 border border-gray-300 rounded-[2px] px-3 h-10 outline-none focus:border-black text-[13px] uppercase">
                                    <button type="button" id="btn-apply-voucher" class="bg-gray-200 text-gray-500 px-4 h-10 text-[12px] font-bold rounded-[2px] hover:bg-gray-300 transition-colors">
                                        Áp dụng
                                    </button>
                                </div>
                                <p id="voucher-msg" class="text-[11px] mt-1 hidden"></p>
                                
                                <!-- Voucher Suggestions -->
                                <div id="available-vouchers" class="mt-3 space-y-2 hidden">
                                    <p class="text-[11px] font-bold uppercase text-gray-500">Mã ưu đãi dành cho bạn:</p>
                                    <div id="voucher-list" class="space-y-2 max-h-[150px] overflow-y-auto custom-scroll pr-1">
                                        <!-- Injected via JS -->
                                    </div>
                                </div>
                            </div>

                            <div class="space-y-3 pt-4 border-t border-gray-100 text-[13px]">
                                <div class="flex justify-between text-gray-600">
                                    <span>Tạm tính</span>
                                    <span class="font-medium text-black">${formattedTotal}</span>
                                </div>
                                <div class="flex justify-between text-gray-600">
                                    <span>Phí vận chuyển</span>
                                    <span class="font-medium text-black">Miễn phí</span>
                                </div>
                                <div id="discount-row" class="flex justify-between text-green-600 hidden">
                                    <span>Giảm giá</span>
                                    <span class="font-bold" id="discount-amount">-0đ</span>
                                </div>
                                
                                <div class="border-t border-gray-100 my-2"></div>
                                
                                <div class="flex justify-between items-center">
                                    <span class="text-[14px] font-bold text-gray-800">Tổng cộng</span>
                                    <div class="text-right">
                                        <span class="text-[20px] font-bold text-black" id="cart-total">${formattedTotal}</span>
                                    </div>
                                </div>
                            </div>

                             <button id="btn-checkout" class="w-full bg-black text-white h-12 mt-6 text-[14px] font-bold uppercase rounded-[2px] hover:bg-gray-800 transition-colors shadow-lg">
                                Hoàn tất đơn hàng
                            </button>
                            
                            <div class="mt-4 text-center">
                                <a href="?view=lookup" class="text-[12px] text-gray-500 hover:text-black underline">Tra cứu đơn hàng đã đặt</a>
                            </div>

                        </div>
                    </div>

                </div>
            </div>

            <div class="lg:hidden fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 shadow-[0_-4px_10px_rgba(0,0,0,0.05)] z-50 p-4">
                <div class="flex justify-between items-center">
                    <div>
                        <div class="text-[12px] text-gray-500">Tổng thanh toán</div>
                        <div class="text-[16px] font-bold text-black">${formattedTotal}</div>
                    </div>
                    <button id="btn-checkout-mobile" class="bg-black text-white h-11 px-8 text-[13px] font-bold uppercase rounded-[2px]">
                        Đặt hàng
                    </button>
                </div>
            </div>

        </section>
        
        ${this.sharedComponents.renderFooter()}
        `;
    }

    bindEvents(): void {
        this.sharedComponents.bindEvents();

        // Handle item removal
        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const target = e.currentTarget as HTMLElement;
                const id = target.dataset.id;
                const color = target.dataset.color;
                const size = target.dataset.size;

                // Dispatch custom event for controller to handle
                const event = new CustomEvent('remove-cart-item', {
                    detail: { id, color, size }
                });
                document.dispatchEvent(event);
            });
        });

        // Handle checkout
        const checkoutBtns = [document.getElementById('btn-checkout'), document.getElementById('btn-checkout-mobile')];
        checkoutBtns.forEach(btn => {
            if (btn) {
                btn.addEventListener('click', () => {
                    const event = new CustomEvent('place-order');
                    document.dispatchEvent(event);
                });
            }
        });

        // Handle Location Change Events
        const provinceSelect = document.getElementById('billing-province');
        if (provinceSelect) {
            provinceSelect.addEventListener('change', (e) => {
                const provinceId = (e.target as HTMLSelectElement).value;
                document.dispatchEvent(new CustomEvent('province-changed', { detail: { provinceId } }));
            });
        }

        const districtSelect = document.getElementById('billing-district');
        if (districtSelect) {
            districtSelect.addEventListener('change', (e) => {
                const districtId = (e.target as HTMLSelectElement).value;
                document.dispatchEvent(new CustomEvent('district-changed', { detail: { districtId } }));
            });
        }
    }

    updateProvinces(provinces: any[]): void {
        const select = document.getElementById('billing-province') as HTMLSelectElement;
        if (select) {
            select.innerHTML = '<option value="">Tỉnh / Thành</option>' +
                provinces.map(p => `<option value="${p.id}">${p.full_name}</option>`).join('');
        }
    }

    updateDistricts(districts: any[]): void {
        const select = document.getElementById('billing-district') as HTMLSelectElement;
        const wardSelect = document.getElementById('billing-ward') as HTMLSelectElement;

        if (select) {
            select.disabled = false;
            select.innerHTML = '<option value="">Quận / Huyện</option>' +
                districts.map(d => `<option value="${d.id}">${d.full_name}</option>`).join('');

            // Reset and disable ward select when districts update
            if (wardSelect) {
                wardSelect.innerHTML = '<option value="">Phường / Xã</option>';
                wardSelect.disabled = true;
            }
        }
    }

    updateWards(wards: any[]): void {
        const select = document.getElementById('billing-ward') as HTMLSelectElement;
        if (select) {
            select.disabled = false;
            select.innerHTML = '<option value="">Phường / Xã</option>' +
                wards.map(w => `<option value="${w.id}">${w.full_name}</option>`).join('');
        }
    }

    getBillingInfo(): any {
        const pSelect = document.getElementById('billing-province') as HTMLSelectElement;
        const dSelect = document.getElementById('billing-district') as HTMLSelectElement;
        const wSelect = document.getElementById('billing-ward') as HTMLSelectElement;

        return {
            name: (document.getElementById('billing-name') as HTMLInputElement)?.value,
            email: (document.getElementById('billing-email') as HTMLInputElement)?.value,
            phone: (document.getElementById('billing-phone') as HTMLInputElement)?.value,
            address: (document.getElementById('billing-address') as HTMLInputElement)?.value,
            provinceId: pSelect?.value,
            districtId: dSelect?.value,
            wardId: wSelect?.value,
            provinceName: pSelect?.options[pSelect.selectedIndex]?.text,
            districtName: dSelect?.options[dSelect.selectedIndex]?.text,
            wardName: wSelect?.options[wSelect.selectedIndex]?.text,
            note: (document.getElementById('billing-note') as HTMLTextAreaElement)?.value,
            paymentMethod: (document.querySelector('input[name="payment_method"]:checked') as HTMLInputElement)?.value || 'cod'
        };
    }

    renderVouchers(vouchers: any[], cartTotal: number): void {
        const container = document.getElementById('available-vouchers');
        const list = document.getElementById('voucher-list');

        if (container && list) {
            if (vouchers.length > 0) {
                container.classList.remove('hidden');
                list.innerHTML = vouchers.map(v => {
                    // Check if eligible based on minimum order value
                    const isEligible = cartTotal >= v.minPrice;
                    
                    // Calculate actual discount
                    let discount = 0;
                    if (v.discountType === 'percent') {
                        discount = Math.round(cartTotal * (v.discountValue / 100));
                    } else {
                        discount = v.discountValue;
                    }
                    
                    // Apply maxDiscount cap (support both maxDiscount and old maxPrice field)
                    const maxDiscountCap = v.maxDiscount || v.maxPrice || 0;
                    if (maxDiscountCap > 0 && discount > maxDiscountCap) {
                        discount = maxDiscountCap;
                    }
                    
                    const discountText = v.discountType === 'percent' 
                        ? `${v.discountValue}%` 
                        : `${v.discountValue.toLocaleString('vi-VN')}đ`;

                    // Build condition text
                    let conditionText = `Đơn từ ${v.minPrice.toLocaleString('vi-VN')}đ`;
                    if (maxDiscountCap > 0) {
                        conditionText += ` - Giảm tối đa ${maxDiscountCap.toLocaleString('vi-VN')}đ`;
                    }

                    return `
                    <div class="p-2 border border-dashed ${isEligible ? 'border-green-300 bg-green-50' : 'border-gray-300 bg-gray-50 opacity-60'} rounded-[2px] flex justify-between items-center group relative">
                        <div>
                             <p class="font-bold text-[12px] ${isEligible ? 'text-green-700' : 'text-gray-500'}">${v.code}</p>
                             <p class="text-[10px] text-gray-500">Giảm ${discountText} (${conditionText})</p>
                        </div>
                        ${isEligible ?
                            `<button type="button" class="btn-use-voucher text-[10px] font-bold uppercase text-white bg-green-600 px-2 py-1 rounded-[2px] hover:bg-green-700" data-code="${v.code}">Dùng</button>` :
                            `<span class="text-[10px] text-gray-400 italic">Chưa đủ điều kiện</span>`
                        }
                    </div>
                    `;
                }).join('');
            } else {
                container.classList.add('hidden');
            }
        }
    }

    updateTotalDisplay(subtotal: number, discount: number, total: number): void {
        const discountRow = document.getElementById('discount-row');
        const discountAmount = document.getElementById('discount-amount');
        const totalEl = document.getElementById('cart-total');

        if (discountRow && discountAmount) {
            if (discount > 0) {
                discountRow.classList.remove('hidden');
                discountAmount.textContent = `-${discount.toLocaleString('vi-VN')}đ`;
            } else {
                discountRow.classList.add('hidden');
            }
        }

        if (totalEl) {
            totalEl.textContent = `${total.toLocaleString('vi-VN')}đ`;
        }
    }

    showVoucherMessage(msg: string, isError: boolean = false): void {
        const el = document.getElementById('voucher-msg');
        if (el) {
            el.textContent = msg;
            el.className = `text-[11px] mt-1 block ${isError ? 'text-red-500' : 'text-green-600'}`;
            // Auto hide after 3 seconds
            setTimeout(() => {
                if (el) el.classList.add('hidden');
            }, 3000);
        }
    }
}
