import { AdminBaseView } from "./AdminBaseView.js";

export class AdminProductView extends AdminBaseView {
    renderContent(products: any[], pagination?: any): string {
        return `
            <div class="space-y-6">
                <!-- Header -->
                <div class="flex items-center justify-between">
                    <div>
                        <h2 class="text-2xl font-bold text-gray-900">Quản lý sản phẩm</h2>
                        <p class="text-base text-gray-500 mt-1">Danh sách tất cả sản phẩm trong cửa hàng</p>
                    </div>
                    <button id="btnAddProduct" class="h-12 px-6 bg-blue-600 text-white text-base font-medium rounded-xl hover:bg-blue-700 transition-colors flex items-center gap-2">
                        <i class="fas fa-plus"></i>
                        Thêm sản phẩm
                    </button>
                </div>

                <!-- Table -->
                <div class="bg-white rounded-xl border-2 border-gray-200 overflow-hidden">
                    <div class="overflow-x-auto">
                        <table class="w-full">
                            <thead class="bg-gray-50 border-b-2 border-gray-200">
                                <tr>
                                    <th class="px-8 py-4 text-left text-base font-semibold text-gray-700">Sản phẩm</th>
                                    <th class="px-8 py-4 text-left text-base font-semibold text-gray-700">Danh mục</th>
                                    <th class="px-8 py-4 text-left text-base font-semibold text-gray-700">Giá</th>
                                    <th class="px-8 py-4 text-left text-base font-semibold text-gray-700">Kho</th>
                                    <th class="px-8 py-4 text-left text-base font-semibold text-gray-700">Đã bán</th>
                                    <th class="px-8 py-4 text-right text-base font-semibold text-gray-700">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-gray-200">
                                ${products.length > 0 ? products.map(p => this.renderProductRow(p)).join('') : this.renderEmptyState()}
                            </tbody>
                        </table>
                    </div>
                    ${pagination ? this.renderPagination(pagination) : ''}
                </div>
            </div>

            <!-- Product Modal -->
            ${this.renderModal()}
        `;
    }

    private renderProductRow(product: any): string {
        const image = product.image || 'https://placehold.co/100';
        const totalStock = this.getTotalStock(product);
        const categoryName = typeof product.category === 'object' ? (product.category?.name || 'N/A') : (product.category || 'N/A');

        return `
            <tr class="hover:bg-gray-50 transition-colors">
                <td class="px-8 py-5 w-96">
                    <div class="flex items-center gap-4">
                        <div class="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0 border-2 border-gray-200">
                            <img src="${image}" class="w-full h-full object-cover" alt="${product.name}">
                        </div>
                        <div class="min-w-0 flex-1">
                            <div class="text-base font-medium text-gray-900 truncate">${product.name}</div>
                            <div class="text-sm text-gray-500">#${String(product.id || product._id || '').substring(0, 8)}</div>
                        </div>
                    </div>
                </td>
                <td class="px-8 py-5">
                    <span class="text-base text-gray-700">${categoryName}</span>
                </td>
                <td class="px-8 py-5">
                    ${this.renderPrice(product)}
                </td>
                <td class="px-8 py-5">
                    <span class="text-base font-medium text-gray-900">${totalStock}</span>
                </td>
                <td class="px-8 py-5">
                    <span class="text-base text-gray-700">${product.soldCount || 0}</span>
                </td>
                <td class="px-8 py-5 text-right">
                    <div class="flex items-center justify-end gap-2">
                        <button class="edit-product-btn w-10 h-10 flex items-center justify-center text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors" data-id="${product.id || product._id}">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="delete-product-btn w-10 h-10 flex items-center justify-center text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors" data-id="${product.id || product._id}">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }

    private getTotalStock(product: any): number {
        if (!product.variants || !Array.isArray(product.variants)) return 0;
        return product.variants.reduce((total: number, variant: any) => {
            if (!variant.sizes || !Array.isArray(variant.sizes)) return total;
            return total + variant.sizes.reduce((sum: number, size: any) => sum + (size.stock || 0), 0);
        }, 0);
    }

    private renderPrice(product: any): string {
        const price = this.parsePrice(product.price);
        const salePrice = this.parsePrice(product.salePrice);
        
        return `
            <div>
                <div class="text-base font-semibold text-gray-900">${this.formatPrice(price)}</div>
                ${salePrice > 0 && salePrice < price 
                    ? `<div class="text-sm font-semibold text-red-600">${this.formatPrice(salePrice)}</div>` 
                    : `<div class="text-sm text-gray-400">-</div>`
                }
            </div>
        `;
    }

    private parsePrice(price: any): number {
        if (typeof price === 'number') return price;
        if (typeof price === 'string') {
            const cleaned = price.replace(/[^\d]/g, '');
            return parseInt(cleaned) || 0;
        }
        return 0;
    }

    private formatPrice(price: number): string {
        return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + '₫';
    }

    private renderEmptyState(): string {
        return `
            <tr>
                <td colspan="6" class="px-8 py-16 text-center">
                    <div class="flex flex-col items-center">
                        <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                            <i class="fas fa-box text-2xl text-gray-400"></i>
                        </div>
                        <h3 class="text-base font-medium text-gray-900 mb-1">Chưa có sản phẩm</h3>
                        <p class="text-base text-gray-500">Bắt đầu bằng cách thêm sản phẩm đầu tiên</p>
                    </div>
                </td>
            </tr>
        `;
    }

    private renderPagination(pagination: any): string {
        const { currentPage, totalPages } = pagination;
        if (totalPages <= 1) return '';
        
        return `
            <div class="px-8 py-5 border-t-2 border-gray-200 bg-gray-50 flex items-center justify-between">
                <div class="text-base text-gray-700">
                    Trang <span class="font-semibold">${currentPage}</span> / <span class="font-semibold">${totalPages}</span>
                </div>
                <div class="flex items-center gap-2">
                    <button class="pagination-btn w-11 h-11 flex items-center justify-center rounded-xl border-2 transition-colors ${currentPage === 1 ? 'border-gray-200 text-gray-300 cursor-not-allowed' : 'border-gray-300 text-gray-700 hover:bg-white hover:border-gray-400'}" 
                        data-page="${currentPage - 1}" ${currentPage === 1 ? 'disabled' : ''}>
                        <i class="fas fa-chevron-left"></i>
                    </button>
                    ${this.renderPageNumbers(currentPage, totalPages)}
                    <button class="pagination-btn w-11 h-11 flex items-center justify-center rounded-xl border-2 transition-colors ${currentPage === totalPages ? 'border-gray-200 text-gray-300 cursor-not-allowed' : 'border-gray-300 text-gray-700 hover:bg-white hover:border-gray-400'}" 
                        data-page="${currentPage + 1}" ${currentPage === totalPages ? 'disabled' : ''}>
                        <i class="fas fa-chevron-right"></i>
                    </button>
                </div>
            </div>
        `;
    }

    private renderPageNumbers(current: number, total: number): string {
        let html = '';
        const maxVisible = 5;
        
        let start = Math.max(1, current - Math.floor(maxVisible / 2));
        let end = Math.min(total, start + maxVisible - 1);
        
        if (end - start < maxVisible - 1) {
            start = Math.max(1, end - maxVisible + 1);
        }
        
        for (let i = start; i <= end; i++) {
            const isActive = i === current;
            html += `
                <button class="pagination-btn w-11 h-11 flex items-center justify-center text-base font-semibold rounded-xl border-2 transition-colors ${isActive ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-300 text-gray-700 hover:bg-white hover:border-gray-400'}" 
                    data-page="${i}">${i}</button>
            `;
        }
        
        return html;
    }

    private renderModal(): string {
        return `
            <div id="product-modal" class="fixed inset-0 z-50 hidden">
                <div id="modal-backdrop" class="absolute inset-0 bg-black/50"></div>
                <div id="modal-content" class="absolute top-0 right-0 h-full w-full max-w-4xl bg-white shadow-2xl transform translate-x-full transition-transform duration-300 overflow-y-auto">
                    
                    <!-- Modal Header -->
                    <div class="sticky top-0 bg-white border-b-2 border-gray-200 px-8 py-5 flex items-center justify-between z-10">
                        <h3 id="modal-title" class="text-xl font-bold text-gray-900">Thêm sản phẩm mới</h3>
                        <button id="close-modal-btn" class="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-colors">
                            <i class="fas fa-times text-xl"></i>
                        </button>
                    </div>

                    <!-- Modal Body -->
                    <form id="product-form" class="p-8">
                        <input type="hidden" id="product-id" name="id">

                        <!-- Thông tin cơ bản -->
                        <div class="mb-8">
                            <h4 class="text-lg font-semibold text-gray-900 mb-5 pb-3 border-b-2 border-gray-200">Thông tin cơ bản</h4>
                            
                            <div class="space-y-5">
                                <div>
                                    <label class="block text-base font-medium text-gray-700 mb-2">Tên sản phẩm *</label>
                                    <input type="text" name="name" required 
                                        class="w-full h-12 px-4 border-2 border-gray-300 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                                </div>

                                <div>
                                    <label class="block text-base font-medium text-gray-700 mb-2">Danh mục *</label>
                                    <select id="category-select" name="category" required 
                                        class="w-full h-12 px-4 border-2 border-gray-300 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white">
                                        <option value="">Chọn danh mục</option>
                                    </select>
                                </div>

                                <div class="grid grid-cols-2 gap-5">
                                    <div>
                                        <label class="block text-base font-medium text-gray-700 mb-2">Giá gốc *</label>
                                        <input type="number" name="price" required min="0" 
                                            class="w-full h-12 px-4 border-2 border-gray-300 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                                    </div>
                                    <div>
                                        <label class="block text-base font-medium text-gray-700 mb-2">Giá khuyến mãi</label>
                                        <input type="number" id="sale-price-input" name="salePrice" min="0" disabled
                                            class="w-full h-12 px-4 border-2 border-gray-300 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed" 
                                            placeholder="Chỉ nhập khi có SALE">
                                    </div>
                                </div>

                                <div>
                                    <label class="block text-base font-medium text-gray-700 mb-2">Mô tả</label>
                                    <textarea name="description" rows="4" 
                                        class="w-full px-4 py-3 border-2 border-gray-300 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"></textarea>
                                </div>

                                <div>
                                    <label class="block text-base font-medium text-gray-700 mb-3">Badges</label>
                                    <div class="flex flex-wrap gap-4">
                                        <label class="flex items-center cursor-pointer">
                                            <input type="checkbox" name="badge" value="NEW" class="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500">
                                            <span class="ml-2 text-base text-gray-700">NEW</span>
                                        </label>
                                        <label class="flex items-center cursor-pointer">
                                            <input type="checkbox" id="sale-badge-checkbox" name="badge" value="SALE" class="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500">
                                            <span class="ml-2 text-base text-gray-700">SALE</span>
                                        </label>
                                        <label class="flex items-center cursor-pointer">
                                            <input type="checkbox" name="badge" value="AIRFLEX" class="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500">
                                            <span class="ml-2 text-base text-gray-700">AIRFLEX</span>
                                        </label>
                                    </div>
                                </div>

                                <div>
                                    <label class="block text-base font-medium text-gray-700 mb-2">Bảng size guide (ảnh)</label>
                                    <input type="file" id="size-guide-input" accept="image/*" 
                                        class="w-full text-base file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-base file:font-medium file:bg-gray-50 file:text-gray-700 hover:file:bg-gray-100">
                                    <img id="size-guide-preview" class="mt-3 max-w-md rounded-xl border-2 border-gray-200 hidden">
                                </div>
                            </div>
                        </div>

                        <!-- Sizes chung -->
                        <div class="mb-8">
                            <h4 class="text-lg font-semibold text-gray-900 mb-5 pb-3 border-b-2 border-gray-200">Sizes sản phẩm</h4>
                            <p class="text-base text-gray-600 mb-4">Chọn các sizes có sẵn cho sản phẩm này (áp dụng cho tất cả màu)</p>
                            
                            <div class="flex flex-wrap gap-4">
                                <label class="flex items-center cursor-pointer">
                                    <input type="checkbox" class="global-size-checkbox w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500" value="S" checked>
                                    <span class="ml-2 text-base font-medium text-gray-700">S</span>
                                </label>
                                <label class="flex items-center cursor-pointer">
                                    <input type="checkbox" class="global-size-checkbox w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500" value="M" checked>
                                    <span class="ml-2 text-base font-medium text-gray-700">M</span>
                                </label>
                                <label class="flex items-center cursor-pointer">
                                    <input type="checkbox" class="global-size-checkbox w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500" value="L" checked>
                                    <span class="ml-2 text-base font-medium text-gray-700">L</span>
                                </label>
                                <label class="flex items-center cursor-pointer">
                                    <input type="checkbox" class="global-size-checkbox w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500" value="XL">
                                    <span class="ml-2 text-base font-medium text-gray-700">XL</span>
                                </label>
                                <label class="flex items-center cursor-pointer">
                                    <input type="checkbox" class="global-size-checkbox w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500" value="XXL">
                                    <span class="ml-2 text-base font-medium text-gray-700">XXL</span>
                                </label>
                            </div>
                        </div>

                        <!-- Màu sắc -->
                        <div class="mb-8">
                            <div class="flex items-center justify-between mb-5 pb-3 border-b-2 border-gray-200">
                                <h4 class="text-lg font-semibold text-gray-900">Màu sắc</h4>
                                <button type="button" id="add-variant-btn" 
                                    class="h-11 px-5 bg-blue-50 text-blue-700 text-base font-medium rounded-xl hover:bg-blue-100 transition-colors">
                                    <i class="fas fa-plus mr-2"></i>Thêm màu
                                </button>
                            </div>
                            <div id="variants-container"></div>
                        </div>

                        <!-- Actions -->
                        <div class="flex items-center justify-end gap-4 pt-6 border-t-2 border-gray-200">
                            <button type="button" id="cancel-modal-btn" 
                                class="h-12 px-6 bg-white text-gray-700 text-base font-medium border-2 border-gray-300 rounded-xl hover:bg-gray-50 transition-colors">
                                Hủy
                            </button>
                            <button type="submit" id="save-product-btn" 
                                class="h-12 px-8 bg-blue-600 text-white text-base font-semibold rounded-xl hover:bg-blue-700 transition-colors">
                                Lưu sản phẩm
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        `;
    }
}
