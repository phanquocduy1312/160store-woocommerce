export interface Voucher {
    _id: string;
    name: string;
    code: string;
    discountValue: number;
    discountType: 'fixed' | 'percent';
    minPrice: number;
    maxDiscount: number;
    image?: { url: string; public_id: string };
    createdAt: string;
}

export class AdminVoucherView {
    render(vouchers: Voucher[]): string {
        const rows = vouchers.map(v => {
            const discountDisplay = v.discountType === 'percent' 
                ? `${v.discountValue}%` 
                : `${new Intl.NumberFormat('vi-VN').format(v.discountValue)}₫`;
            
            const maxDiscountDisplay = v.maxDiscount > 0 
                ? `${new Intl.NumberFormat('vi-VN').format(v.maxDiscount)}₫`
                : 'Không giới hạn';

            return `
            <tr class="hover:bg-blue-50/40 transition-all group border-b border-gray-100">
                <td class="px-8 py-5">
                    <div class="flex items-center gap-4">
                        <div class="w-20 h-20 rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 flex-shrink-0 border-2 border-blue-100 shadow-sm flex items-center justify-center p-2">
                            ${v.image?.url ? `<img src="${v.image.url}" class="max-w-full max-h-full object-contain">` : `<i class="fas fa-ticket-alt text-2xl text-blue-400"></i>`}
                        </div>
                        <div>
                            <div class="font-semibold text-gray-900" style="font-size: 16px;">${v.name}</div>
                            <div class="text-gray-500 text-sm mt-1">Mã: <span class="font-mono font-bold text-blue-600">${v.code}</span></div>
                        </div>
                    </div>
                </td>
                <td class="px-8 py-5">
                    <div class="inline-flex items-center gap-2 px-3 py-2 rounded-xl font-bold ${v.discountType === 'percent' ? 'bg-purple-50 text-purple-700 border-2 border-purple-200' : 'bg-emerald-50 text-emerald-700 border-2 border-emerald-200'}" style="font-size: 15px;">
                        <i class="fas ${v.discountType === 'percent' ? 'fa-percentage' : 'fa-coins'}"></i>
                        ${discountDisplay}
                    </div>
                </td>
                <td class="px-8 py-5">
                    <div class="font-medium text-gray-900" style="font-size: 16px;">${new Intl.NumberFormat('vi-VN').format(v.minPrice)}₫</div>
                    <div class="text-gray-500 text-sm">Đơn tối thiểu</div>
                </td>
                <td class="px-8 py-5">
                    <div class="font-medium text-gray-900" style="font-size: 16px;">${maxDiscountDisplay}</div>
                    <div class="text-gray-500 text-sm">Giảm tối đa</div>
                </td>
                <td class="px-8 py-5">
                    <div class="text-gray-600" style="font-size: 15px;">${new Date(v.createdAt).toLocaleDateString('vi-VN')}</div>
                </td>
                <td class="px-8 py-5 text-right">
                    <div class="flex items-center justify-end gap-2">
                        <button class="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all" onclick="editVoucher('${v._id}')" title="Chỉnh sửa">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" onclick="deleteVoucher('${v._id}')" title="Xóa">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
            `;
        }).join('');

        return `
            <div class="p-8 space-y-6">
                <!-- Header -->
                <div class="flex items-center justify-between mb-2">
                    <div>
                        <h1 class="text-gray-900 font-semibold mb-2" style="font-size: 28px;">Quản lý Voucher</h1>
                        <p class="text-gray-500" style="font-size: 16px;">Tạo và quản lý mã giảm giá cho khách hàng</p>
                    </div>
                    <button id="btnAddVoucher" class="h-12 px-6 bg-blue-600 text-white text-base font-medium rounded-xl hover:bg-blue-700 transition-colors flex items-center gap-2 shadow-sm">
                        <i class="fas fa-plus"></i>
                        Thêm voucher
                    </button>
                </div>

                <!-- Stats Cards -->
                <div class="grid grid-cols-4 gap-4">
                    <div class="bg-white rounded-2xl border-2 border-gray-200 p-5 hover:shadow-md transition-all">
                        <div class="flex items-center justify-between mb-3">
                            <div class="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                                <i class="fas fa-ticket-alt text-blue-600 text-xl"></i>
                            </div>
                            <span class="text-3xl font-bold text-gray-900">${vouchers.length}</span>
                        </div>
                        <div class="text-gray-600 font-medium" style="font-size: 14px;">Tổng voucher</div>
                    </div>

                    <div class="bg-white rounded-2xl border-2 border-gray-200 p-5 hover:shadow-md transition-all">
                        <div class="flex items-center justify-between mb-3">
                            <div class="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                                <i class="fas fa-percentage text-purple-600 text-xl"></i>
                            </div>
                            <span class="text-3xl font-bold text-gray-900">${vouchers.filter(v => v.discountType === 'percent').length}</span>
                        </div>
                        <div class="text-gray-600 font-medium" style="font-size: 14px;">Giảm theo %</div>
                    </div>

                    <div class="bg-white rounded-2xl border-2 border-gray-200 p-5 hover:shadow-md transition-all">
                        <div class="flex items-center justify-between mb-3">
                            <div class="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center">
                                <i class="fas fa-coins text-emerald-600 text-xl"></i>
                            </div>
                            <span class="text-3xl font-bold text-gray-900">${vouchers.filter(v => v.discountType === 'fixed').length}</span>
                        </div>
                        <div class="text-gray-600 font-medium" style="font-size: 14px;">Giảm cố định</div>
                    </div>

                    <div class="bg-white rounded-2xl border-2 border-gray-200 p-5 hover:shadow-md transition-all">
                        <div class="flex items-center justify-between mb-3">
                            <div class="w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center">
                                <i class="fas fa-infinity text-orange-600 text-xl"></i>
                            </div>
                            <span class="text-3xl font-bold text-gray-900">${vouchers.filter(v => v.maxDiscount === 0).length}</span>
                        </div>
                        <div class="text-gray-600 font-medium" style="font-size: 14px;">Không giới hạn</div>
                    </div>
                </div>

                <!-- Table -->
                <div class="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                    <table class="w-full">
                        <thead class="bg-gray-50 border-b-2 border-gray-200">
                            <tr>
                                <th class="px-8 py-4 text-left text-base font-semibold text-gray-700">Voucher</th>
                                <th class="px-8 py-4 text-left text-base font-semibold text-gray-700">Giảm giá</th>
                                <th class="px-8 py-4 text-left text-base font-semibold text-gray-700">Điều kiện</th>
                                <th class="px-8 py-4 text-left text-base font-semibold text-gray-700">Giới hạn</th>
                                <th class="px-8 py-4 text-left text-base font-semibold text-gray-700">Ngày tạo</th>
                                <th class="px-8 py-4 text-right text-base font-semibold text-gray-700 w-32">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${vouchers.length > 0 ? rows : `
                                <tr>
                                    <td colspan="6" class="px-8 py-20 text-center">
                                        <div class="flex flex-col items-center">
                                            <div class="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl flex items-center justify-center mb-5 shadow-inner">
                                                <i class="fas fa-ticket-alt text-4xl text-gray-400"></i>
                                            </div>
                                            <h3 class="font-semibold text-gray-900 mb-2" style="font-size: 19px;">Chưa có voucher nào</h3>
                                            <p class="text-gray-500" style="font-size: 16px;">Tạo voucher đầu tiên để khuyến mãi cho khách hàng</p>
                                        </div>
                                    </td>
                                </tr>
                            `}
                        </tbody>
                    </table>
                </div>

                <!-- Modal -->
                ${this.renderModal()}
            </div>
        `;
    }

    private renderModal(): string {
        return `
            <div id="voucherModal" class="fixed inset-0 z-[100] hidden">
                <div class="absolute inset-0 bg-gray-900/70 backdrop-blur-sm" id="closeVoucherOverlay"></div>
                <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl">
                    <!-- Modal Header -->
                    <div class="sticky top-0 bg-white border-b-2 border-gray-200 px-8 py-5 flex items-center justify-between z-10 rounded-t-3xl">
                        <h3 id="voucher-modal-title" class="text-xl font-bold text-gray-900">Thêm voucher mới</h3>
                        <button id="close-voucher-modal-btn" class="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-colors">
                            <i class="fas fa-times text-xl"></i>
                        </button>
                    </div>

                    <!-- Modal Body -->
                    <form id="voucherForm" class="p-8 space-y-6">
                        <input type="hidden" id="voucher-id" name="id">

                        <div class="grid grid-cols-2 gap-6">
                            <div>
                                <label class="block text-base font-medium text-gray-700 mb-2">Tên voucher *</label>
                                <input type="text" id="voucher-name" name="name" required 
                                    class="w-full h-12 px-4 bg-gray-50 border-2 border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-all"
                                    placeholder="VD: Giảm 50K cho đơn từ 500K"
                                    style="font-size: 15px;">
                            </div>

                            <div>
                                <label class="block text-base font-medium text-gray-700 mb-2">Mã voucher *</label>
                                <input type="text" id="voucher-code" name="code" required 
                                    class="w-full h-12 px-4 bg-gray-50 border-2 border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-all uppercase"
                                    placeholder="VD: GIAM50K"
                                    style="font-size: 15px;">
                            </div>
                        </div>

                        <div>
                            <label class="block text-base font-medium text-gray-700 mb-2">Loại giảm giá *</label>
                            <div class="grid grid-cols-2 gap-4">
                                <label class="relative flex items-center p-4 border-2 border-gray-200 rounded-xl cursor-pointer hover:border-blue-300 transition-all has-[:checked]:border-blue-500 has-[:checked]:bg-blue-50">
                                    <input type="radio" name="discountType" value="fixed" checked class="w-5 h-5 text-blue-600">
                                    <div class="ml-3">
                                        <div class="font-semibold text-gray-900" style="font-size: 15px;">Giảm cố định</div>
                                        <div class="text-sm text-gray-500">Giảm số tiền cụ thể</div>
                                    </div>
                                </label>
                                <label class="relative flex items-center p-4 border-2 border-gray-200 rounded-xl cursor-pointer hover:border-blue-300 transition-all has-[:checked]:border-blue-500 has-[:checked]:bg-blue-50">
                                    <input type="radio" name="discountType" value="percent" class="w-5 h-5 text-blue-600">
                                    <div class="ml-3">
                                        <div class="font-semibold text-gray-900" style="font-size: 15px;">Giảm theo %</div>
                                        <div class="text-sm text-gray-500">Giảm phần trăm đơn hàng</div>
                                    </div>
                                </label>
                            </div>
                        </div>

                        <div class="grid grid-cols-2 gap-6">
                            <div>
                                <label class="block text-base font-medium text-gray-700 mb-2">Giá trị giảm *</label>
                                <div class="relative">
                                    <input type="number" id="voucher-discount" name="discountValue" required min="0"
                                        class="w-full h-12 px-4 bg-gray-50 border-2 border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-all"
                                        placeholder="0"
                                        style="font-size: 15px;">
                                    <span id="discount-unit" class="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">₫</span>
                                </div>
                            </div>

                            <div>
                                <label class="block text-base font-medium text-gray-700 mb-2">Đơn tối thiểu *</label>
                                <input type="number" id="voucher-minprice" name="minPrice" required min="0"
                                    class="w-full h-12 px-4 bg-gray-50 border-2 border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-all"
                                    placeholder="0"
                                    style="font-size: 15px;">
                            </div>
                        </div>

                        <div>
                            <label class="block text-base font-medium text-gray-700 mb-2">Giảm tối đa</label>
                            <input type="number" id="voucher-maxdiscount" name="maxDiscount" min="0"
                                class="w-full h-12 px-4 bg-gray-50 border-2 border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-all"
                                placeholder="0 = Không giới hạn"
                                style="font-size: 15px;">
                            <p class="text-sm text-gray-500 mt-2">Để trống hoặc nhập 0 nếu không giới hạn số tiền giảm tối đa</p>
                        </div>

                        <div>
                            <label class="block text-base font-medium text-gray-700 mb-2">Hình ảnh voucher</label>
                            <input type="file" id="voucher-image" name="image" accept="image/*"
                                class="w-full h-12 px-4 bg-gray-50 border-2 border-gray-200 rounded-xl text-gray-900 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                style="font-size: 15px;">
                            <div id="voucher-image-preview" class="mt-3 hidden">
                                <img src="" alt="Preview" class="w-full h-32 object-cover rounded-xl border-2 border-gray-200">
                            </div>
                        </div>

                        <!-- Actions -->
                        <div class="flex items-center gap-3 pt-4 border-t-2 border-gray-100">
                            <button type="button" id="cancel-voucher-btn" class="flex-1 h-12 px-6 bg-gray-100 text-gray-700 text-base font-medium rounded-xl hover:bg-gray-200 transition-colors">
                                Hủy
                            </button>
                            <button type="submit" class="flex-1 h-12 px-6 bg-blue-600 text-white text-base font-medium rounded-xl hover:bg-blue-700 transition-colors shadow-sm">
                                <i class="fas fa-save mr-2"></i>
                                Lưu voucher
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        `;
    }
}
