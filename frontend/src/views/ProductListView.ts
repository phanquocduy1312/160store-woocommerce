import { Product } from "../models/Product.js";
import { SharedComponents } from "./SharedComponents.js";

export class ProductListView {
    private sharedComponents: SharedComponents;

    constructor() {
        this.sharedComponents = new SharedComponents();
    }

    render(products: Product[], categories: any[] = [], pageTitle: string = 'Tất cả sản phẩm', bannerImage: string | null = './public/img/bannerProduct.png', showPromotions: boolean = true, pagination?: any, sort?: string): string {
        const productsHtml = products.map(p => this.renderProductCard(p)).join('');

        return `
        <div class="w-full h-auto fixed top-0 left-0 z-[1000] bg-white shadow-sm font-sans">
            ${this.sharedComponents.renderHeader(categories)}
        </div>

        <div class="max-w-[1200px] mx-auto px-4">

            <nav class="flex items-center space-x-2 text-sm mb-4 pt-[190px] ">
                <a href="/" class="text-gray-500 hover:text-black transition">Trang chủ</a>
                <span class="text-gray-400">/</span>
                <span class="font-bold text-black uppercase tracking-tight">${pageTitle}</span>
            </nav>

            <div class="w-full">
                ${bannerImage ? `<img src="${bannerImage}" alt="Banner ${pageTitle}" class="w-full h-auto block shadow-sm">` : ''}
            </div>

        </div>
        ${showPromotions ? `
        <section class="w-[1200px] mx-auto mt-10 mb-8 px-4 lg:px-0">
            <h2 class="text-xl font-bold uppercase border-l-4 border-black pl-3 mb-6 text-gray-800 tracking-tight">
                ƯU ĐÃI - ONLY ONLINE
            </h2>

            <div class="flex gap-4 overflow-x-auto pb-4 px-1 no-scrollbar select-none">

                <div class="flex-shrink-0 cursor-pointer hover:-translate-y-1 transition-transform duration-300">
                    <img src="https://res.cloudinary.com/dhpjqsng9/image/upload/v1768702800/03_-_voucher_vali_mia_bm6gjo.png"
                        alt="Voucher 10%" class="h-[100px] w-auto object-contain drop-shadow-md hover:drop-shadow-xl" />
                </div>


                <div class="flex-shrink-0 cursor-pointer hover:-translate-y-1 transition-transform duration-300">
                    <img src=" https://res.cloudinary.com/dhpjqsng9/image/upload/v1768702799/03_-_voucher_10__voucher_daily_x2pact.png"
                        alt="Voucher 20k" class="h-[100px] w-auto object-contain drop-shadow-md hover:drop-shadow-xl" />
                </div>

                <div class="flex-shrink-0 cursor-pointer hover:-translate-y-1 transition-transform duration-300">
                    <img src="https://res.cloudinary.com/dhpjqsng9/image/upload/v1768702799/03_-_voucher_20k_-_d_n_t__499k_j14iye.png"
                        alt="Voucher 50k" class="h-[100px] w-auto object-contain drop-shadow-md hover:drop-shadow-xl" />
                </div>

                <div class="flex-shrink-0 cursor-pointer hover:-translate-y-1 transition-transform duration-300">

                    <img src=" https://res.cloudinary.com/dhpjqsng9/image/upload/v1768702799/03_-_voucher_50k_rkmsj2.png"
                        alt="Voucher 80k" class="h-[100px] w-auto object-contain drop-shadow-md hover:drop-shadow-xl" />
                </div>

                <div class="flex-shrink-0 cursor-pointer hover:-translate-y-1 transition-transform duration-300">
                    <img src="https://res.cloudinary.com/dhpjqsng9/image/upload/v1768702799/03_-_voucher_80k_u6tup4.png"
                        alt="Freeship" class="h-[100px] w-auto object-contain drop-shadow-md hover:drop-shadow-xl" />
                </div>

            </div>
        </section>
        ` : ''}
        <section class="w-full bg-white py-10">
            <div class="max-w-[1200px] mx-auto px-4">

                <div class="flex justify-end mb-6 items-center">
                    <label for="sort-select" class="text-sm font-medium text-gray-700 mr-2 uppercase text-[12px]">Sắp xếp:</label>
                    <select id="sort-select" class="border border-gray-300 rounded-sm px-3 py-1.5 text-sm focus:outline-none focus:border-black bg-white uppercase text-[12px]">
                        <option value="default">Mặc định</option>
                        <option value="price-asc">Giá: Thấp đến Cao</option>
                        <option value="price-desc">Giá: Cao đến Thấp</option>
                        <option value="name-asc">Tên: A - Z</option>
                        <option value="name-desc">Tên: Z - A</option>
                        <option value="newest">Mới nhất</option>
                        <option value="oldest">Cũ nhất</option>
                    </select>
                </div>

                <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-10" id="product-grid">
                    ${productsHtml}
                </div>
            </div>
            <!-- Pagination -->
            ${this.renderPagination(pagination, sort)}
            </section>
        <section class="w-full bg-gray-50 py-12">
        <div class="max-w-[1200px] mx-auto px-4">
            
            <h2 class="text-[18px] font-bold text-gray-800 mb-6 uppercase tracking-wider border-b pb-2">
                FAQ - CÂU HỎI THƯỜNG GẶP VỀ ÁO POLO NAM (160STORE)
            </h2>

            <div class="space-y-4">
                
                <details class="group bg-white border border-gray-200 rounded-md shadow-sm" open>
                    <summary class="flex justify-between items-center p-4 cursor-pointer list-none">
                        <span class="text-[14px] font-bold text-gray-800">Áo polo tại 160STORE có gì khác so với thương hiệu khác?</span>
                        <span class="transition group-open:rotate-180">
                            <svg fill="none" height="20" width="20" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path d="M19.5 8.25l-7.5 7.5-7.5-7.5"></path></svg>
                        </span>
                    </summary>
                    <div class="px-4 pb-4 text-[13px] text-gray-600 leading-relaxed border-t pt-3">
                        Điểm khác biệt nằm ở form dáng được tinh chỉnh theo thể hình nam giới Việt. Mỗi chiếc áo polo tại 160STORE đều giữ form tốt, cổ áo không bị nhăn sau nhiều lần giặt, và có chất liệu mát - co giãn - dễ bảo quản. Ngoài ra, sản phẩm từ thương hiệu ICONDENIM và các nhãn độc quyền của 160STORE nên đảm bảo tính nhận diện và độ bền vượt trội.
                    </div>
                </details>

                <details class="group bg-white border border-gray-200 rounded-md shadow-sm">
                    <summary class="flex justify-between items-center p-4 cursor-pointer list-none">
                        <span class="text-[14px] font-bold text-gray-800">Áo polo tại 160STORE có bị co rút sau khi giặt không?</span>
                        <span class="transition group-open:rotate-180">
                            <svg fill="none" height="20" width="20" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path d="M19.5 8.25l-7.5 7.5-7.5-7.5"></path></svg>
                        </span>
                    </summary>
                    <div class="px-4 pb-4 text-[13px] text-gray-600 border-t pt-3">
                        Không. Các dòng polo được dệt từ cotton pique và spandex có khả năng giữ phom và co giãn 4 chiều, nên không bị bai nhão hay co rút nếu giặt đúng hướng dẫn.
                    </div>
                </details>

                <details class="group bg-white border border-gray-200 rounded-md shadow-sm">
                    <summary class="flex justify-between items-center p-4 cursor-pointer list-none">
                        <span class="text-[14px] font-bold text-gray-800">160STORE có những form áo polo nào?</span>
                        <span class="transition group-open:rotate-180">
                            <svg fill="none" height="20" width="20" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path d="M19.5 8.25l-7.5 7.5-7.5-7.5"></path></svg>
                        </span>
                    </summary>
                    <div class="px-4 pb-4 text-[13px] text-gray-600 border-t pt-3 space-y-2">
                        <p>Hiện hệ thống có đủ 2 form phổ biến, ngoài ra có form oversized:</p>
                        <p><strong>Slim fit:</strong> ôm nhẹ, tôn dáng và phù hợp môi trường công sở.</p>
                        <p><strong>Regular fit:</strong> dễ mặc, cân bằng giữa thoải mái và gọn gàng.</p>
                    </div>
                </details>

                <details class="group bg-white border border-gray-200 rounded-md shadow-sm">
                    <summary class="flex justify-between items-center p-4 cursor-pointer list-none">
                        <span class="text-[14px] font-bold text-gray-800">Cách chọn size áo polo tại 160STORE?</span>
                        <span class="transition group-open:rotate-180">
                            <svg fill="none" height="20" width="20" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path d="M19.5 8.25l-7.5 7.5-7.5-7.5"></path></svg>
                        </span>
                    </summary>
                    <div class="px-4 pb-4 text-[13px] text-gray-600 border-t pt-3">
                        <p class="font-semibold mb-2">160STORE phát triển bảng size dựa trên số đo trung bình nam Việt, nên rất dễ chọn:</p>
                        <ul class="list-disc ml-5 space-y-1">
                            <li>S (1m60-1m68, 55-60kg)</li>
                            <li>M (1m60-1m70, 60-70kg)</li>
                            <li>L (1m70-1m80, 70-80kg)</li>
                            <li>XL (1m80-1m88, 80-90kg)</li>
                        </ul>
                        <p class="mt-2 text-red-500 italic">* Nếu phân vân giữa hai size, nên chọn size lớn hơn để thoải mái khi cử động.</p>
                    </div>
                </details>

                <details class="group bg-white border border-gray-200 rounded-md shadow-sm">
                    <summary class="flex justify-between items-center p-4 cursor-pointer list-none">
                        <span class="text-[14px] font-bold text-gray-800">160STORE có chính sách đổi trả với áo polo không?</span>
                        <span class="transition group-open:rotate-180">
                            <svg fill="none" height="20" width="20" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path d="M19.5 8.25l-7.5 7.5-7.5-7.5"></path></svg>
                        </span>
                    </summary>
                    <div class="px-4 pb-4 text-[13px] text-gray-600 border-t pt-3">
                        Có. <strong>Đổi size trong 14 ngày</strong> và <strong>bảo hành đường may 90 ngày</strong> cho tất cả sản phẩm. Nếu mua online, anh/chị có thể đổi tại cửa hàng gần nhất hoặc gửi lại qua bưu điện.
                    </div>
                </details>

            </div>
        </div>
    </section>
        ${this.sharedComponents.renderFooter()}
        `;
    }

    private renderProductCard(p: Product): string {
        const badgesHtml = p.badges.map(badge => {
            let bg = 'bg-gray-200';
            let text = 'text-gray-800';

            if (badge === 'AIRFLEX') {
                bg = 'bg-[#0052cc]';
                text = 'text-white';
            } else if (badge === 'NEW' || badge.includes('MỚI') || badge.includes('New')) {
                bg = 'bg-black'; // Fixed: Using white text on black bg for NEW
                text = 'text-white';
            } else if (badge === 'SALE' || badge.includes('GIẢM')) {
                bg = 'bg-[#D32F2F]';
                text = 'text-white';
            } else if (badge.includes('Vou') || badge.includes('VOUCHER')) {
                bg = 'bg-[#ffcc00]';
                text = 'text-black';
            } else {
               
                if (badge.includes('Hàng Mới')) {
                    return `<span class="border border-black text-black text-[10px] px-2 py-0.5 uppercase rounded-sm">${badge}</span>`;
                }
            }
            return `<span class="${bg} ${text} text-[10px] px-2 py-0.5 rounded-sm font-bold uppercase">${badge}</span>`;
        }).join(' ');

        return `
            <div class="flex flex-col bg-white p-2 rounded-sm shadow-sm cursor-pointer group hover:shadow-lg transition-all border border-transparent hover:border-gray-100">
                <a href="?view=detail&id=${p.id}" class="relative w-full aspect-square overflow-hidden mb-3 block">
                    <img src="${p.image}" alt="${p.name}"
                        class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110">
                </a>
                <div class="flex flex-col gap-2 flex-1">
                    <h3 class="text-[12px] font-medium text-gray-800 line-clamp-2 min-h-[36px] hover:text-blue-700 transition-colors uppercase">
                        <a href="?view=detail&id=${p.id}">${p.name}</a>
                    </h3>
                    <div class="flex items-center gap-2">
                        ${badgesHtml}
                    </div>
                    <div class="flex items-center justify-between mt-auto pt-2">
                        <span class="text-sm font-bold text-black text-[15px]">${p.price}</span>
                         <button class="hover:bg-gray-100 p-1.5 rounded-full">
                            <svg xmlns="http://www.w3.org/2000/svg"
                                width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                stroke-width="2" class="text-gray-600">
                                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                                <path d="M3 6h18" />
                                <path d="M16 10a4 4 0 0 1-8 0" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    bindEvents(): void {
        this.sharedComponents.bindEvents();
    }

    bindSortEvent(handler: (sortValue: string) => void): void {
        const select = document.getElementById('sort-select') as HTMLSelectElement;
        if (select) {
            select.addEventListener('change', (e) => {
                const target = e.target as HTMLSelectElement;
                handler(target.value);
            });
        }
    }

    updateProductGrid(products: Product[]): void {
        const grid = document.getElementById('product-grid');
        if (grid) {
            grid.innerHTML = products.map(p => this.renderProductCard(p)).join('');
        }
    }

    renderPagination(pagination: any, sort?: string): string {
        if (!pagination || pagination.totalPages <= 1) return '';

        const { currentPage, totalPages } = pagination;
        const currentSort = sort || 'default';
        const urlParams = new URLSearchParams(window.location.search);
        const category = urlParams.get('category') || '';
        const search = urlParams.get('search') || '';

        const buildLink = (p: number) => {
            let link = `?view=products&page=${p}`;
            if (category) link += `&category=${category}`;
            if (search) link += `&search=${search}`;
            if (currentSort && currentSort !== 'default') link += `&sort=${currentSort}`;
            return link;
        }

        return `
            <div class="flex justify-center mt-10">
                <div class="flex items-center gap-2">
                    <a href="${buildLink(currentPage - 1)}" 
                        class="px-3 py-2 border border-gray-300 rounded text-sm text-gray-600 hover:bg-gray-50 flex items-center justify-center w-9 h-9 ${currentPage === 1 ? 'pointer-events-none opacity-50' : ''}">
                        <i class="fas fa-chevron-left"></i>
                    </a>
                    
                    ${this.renderPageNumbers(currentPage, totalPages, buildLink)}
                    
                    <a href="${buildLink(currentPage + 1)}" 
                        class="px-3 py-2 border border-gray-300 rounded text-sm text-gray-600 hover:bg-gray-50 flex items-center justify-center w-9 h-9 ${currentPage === totalPages ? 'pointer-events-none opacity-50' : ''}">
                        <i class="fas fa-chevron-right"></i>
                    </a>
                </div>
            </div>
        `;
    }

    private renderPageNumbers(current: number, total: number, linkFn: (p: number) => string): string {
        let html = '';
        const link = (p: number, active: boolean) => `
            <a href="${linkFn(p)}" 
                class="px-3 py-2 border rounded text-sm font-medium transition-colors w-9 h-9 flex items-center justify-center ${active ? 'bg-black text-white border-black' : 'border-gray-300 text-gray-600 hover:bg-gray-50'}">
                ${p}
            </a>
        `;

        if (total <= 7) {
            for (let i = 1; i <= total; i++) html += link(i, i === current);
        } else {
            html += link(1, current === 1);
            if (current > 3) html += `<span class="px-1 text-gray-400">...</span>`;
            const start = Math.max(2, current - 1);
            const end = Math.min(total - 1, current + 1);
            for (let i = start; i <= end; i++) html += link(i, i === current);
            if (current < total - 2) html += `<span class="px-1 text-gray-400">...</span>`;
            html += link(total, current === total);
        }
        return html;
    }
}
