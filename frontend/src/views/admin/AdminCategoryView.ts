import { Category } from "../../models/CategoryModel.js";

export class AdminCategoryView {
    renderList(categories: Category[], pagination?: any): string {
        const renderRow = (cat: Category, level: number = 0) => {
            const paddingLeft = level * 40 + 24;
            const childrenCount = cat.children?.length || 0;
            const hasChildren = childrenCount > 0;

            const mainRow = `
            <tr class="hover:bg-blue-50/40 transition-all group category-row" data-category-id="${cat.id}" data-level="${level}">
                <td class="px-8 py-5 border-b border-gray-100" style="padding-left: ${paddingLeft}px">
                    <div class="flex items-center gap-4">
                        ${hasChildren ? `
                            <button class="category-toggle w-8 h-8 flex items-center justify-center text-gray-400 hover:text-blue-600 hover:bg-blue-100 rounded-lg transition-all" data-category-id="${cat.id}">
                                <i class="fas fa-chevron-right text-sm transition-transform"></i>
                            </button>
                        ` : '<div class="w-8"></div>'}
                        <div class="flex-1 min-w-0">
                            <div class="flex items-center gap-3 mb-1">
                                <span class="text-gray-900 font-medium truncate" style="font-size: 17px; line-height: 1.5;">${cat.name}</span>
                                ${hasChildren ? `<span class="text-gray-400 text-sm flex-shrink-0">(${childrenCount})</span>` : ''}
                            </div>
                            ${cat.slug ? `<div class="text-gray-500 text-sm">/${cat.slug}</div>` : ''}
                        </div>
                    </div>
                </td>
                <td class="px-8 py-5 border-b border-gray-100">
                    ${cat.image ? `
                        <div class="w-24 h-24 rounded-xl bg-gray-50 border-2 border-gray-200 shadow-sm flex items-center justify-center p-2">
                            <img src="${(cat.image as any).url || cat.image}" class="max-w-full max-h-full object-contain" onerror="this.parentElement.innerHTML='<div class=\'w-full h-full flex items-center justify-center text-gray-400\'><i class=\'fas fa-image\'></i></div>'">
                        </div>
                    ` : '<span class="text-gray-300 text-sm">Chưa có ảnh</span>'}
                </td>
                <td class="px-8 py-5 border-b border-gray-100">
                    <span class="inline-flex items-center px-3 py-2 rounded-lg text-sm font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <i class="fas fa-check-circle mr-2"></i>
                        Đang hiển thị
                    </span>
                </td>
                <td class="px-8 py-5 border-b border-gray-100 text-right">
                    <div class="flex items-center justify-end gap-2">
                        ${level === 0 ? `
                        <button class="add-child-btn w-10 h-10 flex items-center justify-center text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all" data-parent-id="${cat.id}" data-parent-name="${cat.name}" title="Thêm danh mục con">
                            <i class="fas fa-plus text-sm"></i>
                        </button>
                        ` : ''}
                        <button class="edit-category-btn w-10 h-10 flex items-center justify-center text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all" data-id="${cat.id}" title="Chỉnh sửa">
                            <i class="fas fa-edit text-sm"></i>
                        </button>
                        <button class="delete-category-btn w-10 h-10 flex items-center justify-center text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" data-id="${cat.id}" title="Xóa">
                            <i class="fas fa-trash text-sm"></i>
                        </button>
                    </div>
                </td>
            </tr>`;

            const childrenRows = (cat.children || []).map(child => renderRow(child, level + 1)).join('');
            return mainRow + (hasChildren ? `<tbody class="category-children hidden" data-parent-id="${cat.id}">${childrenRows}</tbody>` : childrenRows);
        };

        const rows = categories.map(cat => renderRow(cat, 0)).join('');

        return `
            <div class="p-8 space-y-6">
                <!-- Header -->
                <div class="flex items-center justify-between mb-2">
                    <div>
                        <h1 class="text-gray-900 font-semibold mb-2" style="font-size: 28px; line-height: 1.3;">Danh mục sản phẩm</h1>
                        <p class="text-gray-500" style="font-size: 16px;">Quản lý ${this.countTotalCategories(categories)} danh mục</p>
                    </div>
                    <button id="btnAddCategory" class="h-12 px-6 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 shadow-sm hover:shadow-md transition-all flex items-center gap-2.5" style="font-size: 16px;">
                        <i class="fas fa-plus"></i>
                        Thêm danh mục mới
                    </button>
                </div>

                <!-- Search & Actions -->
                <div class="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
                    <div class="flex items-center gap-3">
                        <div class="flex-1 relative">
                            <i class="fas fa-search absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 text-base"></i>
                            <input 
                                type="text" 
                                id="categorySearch"
                                placeholder="Tìm kiếm danh mục theo tên hoặc slug..." 
                                class="w-full h-14 pl-14 pr-5 bg-gray-50 border-2 border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-all"
                                style="font-size: 16px;"
                            >
                        </div>
                        <button id="expandAllBtn" class="h-14 px-5 bg-gray-50 text-gray-700 font-medium border-2 border-gray-200 rounded-xl hover:bg-gray-100 hover:border-gray-300 transition-all flex items-center gap-2.5 whitespace-nowrap" style="font-size: 15px;">
                            <i class="fas fa-chevron-down"></i>
                            Mở tất cả
                        </button>
                        <button id="collapseAllBtn" class="h-14 px-5 bg-gray-50 text-gray-700 font-medium border-2 border-gray-200 rounded-xl hover:bg-gray-100 hover:border-gray-300 transition-all flex items-center gap-2.5 whitespace-nowrap" style="font-size: 15px;">
                            <i class="fas fa-chevron-up"></i>
                            Thu gọn
                        </button>
                    </div>
                </div>

                <!-- Table -->
                <div class="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                    <table class="w-full">
                        <thead class="bg-gray-50 border-b-2 border-gray-200">
                            <tr>
                                <th class="px-8 py-5 text-left font-semibold text-gray-700 uppercase tracking-wider" style="font-size: 13px; letter-spacing: 0.05em;">Tên danh mục</th>
                                <th class="px-8 py-5 text-left font-semibold text-gray-700 uppercase tracking-wider w-40" style="font-size: 13px; letter-spacing: 0.05em;">Hình ảnh</th>
                                <th class="px-8 py-5 text-left font-semibold text-gray-700 uppercase tracking-wider w-48" style="font-size: 13px; letter-spacing: 0.05em;">Trạng thái</th>
                                <th class="px-8 py-5 text-right font-semibold text-gray-700 uppercase tracking-wider w-44" style="font-size: 13px; letter-spacing: 0.05em;">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${categories.length > 0 ? rows : `
                                <tr>
                                    <td colspan="4" class="px-8 py-20 text-center">
                                        <div class="flex flex-col items-center">
                                            <div class="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl flex items-center justify-center mb-5 shadow-inner">
                                                <i class="fas fa-folder-open text-4xl text-gray-400"></i>
                                            </div>
                                            <h3 class="font-semibold text-gray-900 mb-2" style="font-size: 19px;">Chưa có danh mục nào</h3>
                                            <p class="text-gray-500 mb-6" style="font-size: 16px;">Tạo danh mục đầu tiên để bắt đầu phân loại sản phẩm của bạn</p>
                                            <button onclick="document.getElementById('btnAddCategory').click()" class="h-12 px-6 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 shadow-sm hover:shadow-md transition-all flex items-center gap-2" style="font-size: 16px;">
                                                <i class="fas fa-plus"></i>
                                                Thêm danh mục đầu tiên
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            `}
                        </tbody>
                    </table>
                    
                    ${pagination ? this.renderPagination(pagination) : ''}
                </div>
            </div>

            <!-- Modal -->
            <div id="categoryModal" class="fixed inset-0 z-[100] hidden">
                <div class="absolute inset-0 bg-gray-900/70 backdrop-blur-sm" id="closeCatOverlay"></div>
                <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white w-full max-w-2xl rounded-3xl shadow-2xl">
                    <div class="flex items-center justify-between px-8 py-6 border-b-2 border-gray-100">
                        <h3 class="font-semibold text-gray-900" id="catModalTitle" style="font-size: 22px;">Thêm danh mục mới</h3>
                        <button id="closeCatBtn" class="w-11 h-11 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-all">
                            <i class="fas fa-times text-lg"></i>
                        </button>
                    </div>

                    <form id="categoryForm" class="p-8 space-y-7">
                        <input type="hidden" id="catId" name="id">
                        
                        <div>
                            <label class="block font-medium text-gray-700 mb-3" style="font-size: 16px;">
                                Tên danh mục <span class="text-red-500">*</span>
                            </label>
                            <input 
                                type="text" 
                                name="name" 
                                id="catName" 
                                required 
                                class="w-full h-14 px-5 bg-white border-2 border-gray-300 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all" 
                                placeholder="Ví dụ: Áo Polo Nam"
                                style="font-size: 17px;"
                            >
                            <p class="text-gray-500 mt-3 flex items-center gap-2" style="font-size: 15px;">
                                <i class="fas fa-info-circle text-blue-500"></i>
                                Slug sẽ tự động tạo từ tên danh mục
                            </p>
                        </div>
                        
                        <div>
                            <label class="block font-medium text-gray-700 mb-3" style="font-size: 16px;">Danh mục cha</label>
                            <select 
                                name="parentId" 
                                id="catParentId" 
                                class="w-full h-14 px-5 bg-white border-2 border-gray-300 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                style="font-size: 17px;"
                            >
                                <option value="">-- Danh mục gốc --</option>
                            </select>
                            <p class="text-gray-500 mt-3 flex items-center gap-2" style="font-size: 15px;">
                                <i class="fas fa-info-circle text-blue-500"></i>
                                Để trống nếu đây là danh mục cấp cao nhất
                            </p>
                        </div>
                        
                        <div>
                            <label class="block font-medium text-gray-700 mb-4" style="font-size: 16px;">Hình ảnh banner</label>
                            <div class="flex items-start gap-6">
                                <div class="w-44 h-44 border-2 border-dashed border-gray-300 rounded-2xl flex items-center justify-center overflow-hidden bg-gray-50 flex-shrink-0 hover:border-blue-400 hover:bg-blue-50/30 transition-all">
                                    <img id="catImagePreview" src="" class="w-full h-full object-cover hidden">
                                    <div id="catImagePlaceholder" class="text-center">
                                        <i class="fas fa-image text-gray-300 text-5xl block mb-3"></i>
                                        <span class="text-gray-400 font-medium" style="font-size: 14px;">Banner</span>
                                    </div>
                                </div>
                                <div class="flex-1">
                                    <input type="file" name="image" id="catImageInput" accept="image/*" class="hidden">
                                    <button 
                                        type="button" 
                                        onclick="document.getElementById('catImageInput').click()" 
                                        class="h-12 px-6 bg-blue-50 text-blue-700 font-medium rounded-xl hover:bg-blue-100 transition-all mb-5 border-2 border-blue-200 hover:border-blue-300 flex items-center gap-2"
                                        style="font-size: 16px;"
                                    >
                                        <i class="fas fa-upload"></i>
                                        Chọn ảnh từ máy tính
                                    </button>
                                    <div class="space-y-2.5">
                                        <p class="text-gray-600 flex items-center gap-2.5" style="font-size: 15px;">
                                            <i class="fas fa-check text-emerald-500"></i>
                                            Khuyến nghị: 1200x400px
                                        </p>
                                        <p class="text-gray-600 flex items-center gap-2.5" style="font-size: 15px;">
                                            <i class="fas fa-check text-emerald-500"></i>
                                            Định dạng: JPG, PNG, WEBP
                                        </p>
                                        <p class="text-gray-600 flex items-center gap-2.5" style="font-size: 15px;">
                                            <i class="fas fa-check text-emerald-500"></i>
                                            Dung lượng tối đa: 5MB
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="flex items-center justify-end gap-3 pt-7 border-t-2 border-gray-100">
                            <button 
                                type="button" 
                                id="cancelCatBtn" 
                                class="h-13 px-7 bg-white text-gray-700 font-medium border-2 border-gray-300 rounded-xl hover:bg-gray-50 hover:border-gray-400 transition-all"
                                style="font-size: 16px; height: 52px;"
                            >
                                Hủy bỏ
                            </button>
                            <button 
                                type="submit" 
                                class="h-13 px-8 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 shadow-sm hover:shadow-md transition-all flex items-center gap-2.5" 
                                id="saveCatBtn"
                                style="font-size: 16px; height: 52px;"
                            >
                                <i class="fas fa-save"></i>
                                Lưu danh mục
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        `;
    }

    private renderPagination(pagination: any): string {
        const { currentPage, totalPages } = pagination;
        return `
            <div class="px-8 py-5 border-t-2 border-gray-100 bg-gray-50/50 flex items-center justify-between">
                <div class="text-gray-600" style="font-size: 16px;">
                    Trang <span class="font-semibold text-gray-900">${currentPage}</span> / <span class="font-semibold text-gray-900">${totalPages}</span>
                </div>
                <div class="flex items-center gap-2.5">
                    <button class="cat-pagination-btn w-11 h-11 flex items-center justify-center text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all border-2 border-gray-200 hover:border-blue-300 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-gray-500 disabled:hover:border-gray-200" 
                        data-page="${currentPage - 1}" ${currentPage === 1 ? 'disabled' : ''}>
                        <i class="fas fa-chevron-left"></i>
                    </button>
                    ${this.renderPageNumbers(currentPage, totalPages)}
                    <button class="cat-pagination-btn w-11 h-11 flex items-center justify-center text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all border-2 border-gray-200 hover:border-blue-300 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-gray-500 disabled:hover:border-gray-200" 
                        data-page="${currentPage + 1}" ${currentPage === totalPages ? 'disabled' : ''}>
                        <i class="fas fa-chevron-right"></i>
                    </button>
                </div>
            </div>
        `;
    }

    private renderPageNumbers(current: number, total: number): string {
        let html = '';
        const btn = (p: number, active: boolean) => `
            <button class="cat-pagination-btn w-11 h-11 flex items-center justify-center font-semibold rounded-xl transition-all ${active ? 'bg-blue-600 text-white shadow-sm border-2 border-blue-600' : 'text-gray-600 hover:bg-blue-50 hover:text-blue-600 border-2 border-gray-200 hover:border-blue-300'}" data-page="${p}" style="font-size: 16px;">${p}</button>
        `;

        if (total <= 7) {
            for (let i = 1; i <= total; i++) html += btn(i, i === current);
        } else {
            html += btn(1, current === 1);
            if (current > 3) html += `<span class="px-2 text-gray-400 font-medium" style="font-size: 16px;">...</span>`;
            const start = Math.max(2, current - 1);
            const end = Math.min(total - 1, current + 1);
            for (let i = start; i <= end; i++) html += btn(i, i === current);
            if (current < total - 2) html += `<span class="px-2 text-gray-400 font-medium" style="font-size: 16px;">...</span>`;
            html += btn(total, current === total);
        }
        return html;
    }

    private countTotalCategories(categories: Category[]): number {
        let count = categories.length;
        categories.forEach(cat => {
            if (cat.children && cat.children.length > 0) {
                count += this.countTotalCategories(cat.children);
            }
        });
        return count;
    }
}
