import { Product, Combo } from "../models/Product.js";
import { Voucher } from "../models/VoucherModel.js";
import { SharedComponents } from "./SharedComponents.js";

export class HomeView {
    private sharedComponents: SharedComponents;

    constructor() {
        this.sharedComponents = new SharedComponents();
    }

    render(featuredProducts: Product[], newArrivals: Product[], saleProducts: Product[], combos: Combo[], categoryGrids: { title: string, products: Product[] }[], vouchers: Voucher[], categories: any[] = []): string {

        const categorySectionsHtml = categoryGrids.map(grid =>
            this.renderCategoryGrid(grid.title, grid.products)
        ).join('');

        return `
            ${this.sharedComponents.renderHeader(categories)}
            ${this.renderBanner()}
            ${this.renderVouchers(vouchers)}

            ${this.renderFeaturedSection(featuredProducts)}
            ${this.renderNewArrivalsSection(newArrivals)}
            ${this.renderSaleSection(saleProducts)}

        <section class="w-full bg-[#f9f9f9] py-12" >
            <div class="mx-auto px-4 w-[1200px] grid grid-cols-1 lg:grid-cols-2 gap-x-10 gap-y-12" >
                ${categorySectionsHtml}
        </div>
            </section>

            ${this.renderComboSection(combos)}
            ${this.renderQuickViewModal()}
            ${this.sharedComponents.renderFooter()}
        `;
    }



    private renderBanner(): string {
        return `
                    <div class="group w-full max-w-[1200px] mx-auto relative px-4 lg:px-0 pt-[195px]">
                        <div class="swiper mySwiper rounded-lg overflow-hidden shadow-lg">
                            <div class="swiper-wrapper">
                                <div class="swiper-slide">
                                    <img src="./public/img/banner1slide.png" alt="Banner 1" class="w-full h-auto object-cover">
                                </div>
                                <div class="swiper-slide">
                                    <img src="./public/img/banner2slide.png" alt="Banner 2" class="w-full h-auto object-cover">
                                </div>
                                <div class="swiper-slide">
                                    <img src="./public/img/banner3slide.png" alt="Banner 3" class="w-full h-auto object-cover">
                                </div>
                                <div class="swiper-slide">
                                    <img src="./public/img/banner4slide.png" alt="Banner 4" class="w-full h-auto object-cover">
                                </div>
                            </div>
                            <div class="swiper-pagination"></div>
                        </div>

                                                                    <button id="prevBtn"
        class="absolute top-[65%] left-8 z-50 -translate-y-1/2 w-12 h-12 bg-white/80 hover:bg-white text-gray-900 rounded-full flex items-center justify-center shadow-2xl cursor-pointer transition-all duration-300 hover:scale-110 opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto">
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="m15 18-6-6 6-6" />
                </svg>
                </button>

                <button id="nextBtn"
        class="absolute top-[65%] right-8 z-50 -translate-y-1/2 w-12 h-12 bg-white/80 hover:bg-white text-gray-900 rounded-full flex items-center justify-center shadow-2xl cursor-pointer transition-all duration-300 hover:scale-110 opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto">
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="m9 18 6-6-6-6" />
                </svg>
                </button>
                </div>
                    `;
    }

    private renderVouchers(vouchers: Voucher[]): string {
        const voucherItems = vouchers.map(v => `
            <div class="swiper-slide !w-auto">
                <div class="flex-shrink-0 cursor-pointer hover:-translate-y-1 transition-transform duration-300 group relative" onclick="navigator.clipboard.writeText('${v.code}'); Swal.fire({toast:true, position:'top-end', icon:'success', title:'Đã sao chép: ${v.code}', showConfirmButton:false, timer:1500})">
                    <img src="${v.image}"
                        alt="${v.name}" class="h-[100px] w-auto object-contain drop-shadow-md hover:drop-shadow-xl" />
                    <!-- Hint instruction overlay -->
                     <div class="absolute inset-x-0 bottom-0 bg-black/60 text-white text-[10px] text-center opacity-0 group-hover:opacity-100 transition-opacity rounded-b-[2px] py-1">
                        Sao chép
                    </div>
                </div>
            </div>
        `).join('');

        return `
            <section class="w-[1200px] mx-auto mt-10 mb-8 px-4 lg:px-0">
                <h2 class="text-xl font-bold uppercase border-l-4 border-black pl-3 mb-6 text-gray-800 tracking-tight">
                    ƯU ĐÃI - ONLY ONLINE
                </h2>
                <div class="swiper voucherSwiperHome overflow-hidden">
                    <div class="swiper-wrapper">
                        ${voucherItems}
                    </div>
                </div>
            </section>
        `;
    }

    private renderProductCard(product: Product): string {
        const badgesHtml = product.badges.map(badge => {
            let bg = 'bg-gray-200';
            let text = 'text-gray-800';

            if (badge === 'AIRFLEX') {
                bg = 'bg-[#0052cc]';
                text = 'text-white';
            } else if (badge === 'NEW' || badge.includes('MỚI')) {
                bg = 'bg-black';
                text = 'text-white';
            } else if (badge === 'SALE' || badge.includes('GIẢM')) {
                bg = 'bg-[#D32F2F]';
                text = 'text-white';
            } else if (badge.includes('VOUCHER')) {
                bg = 'bg-[#ffcc00]';
                text = 'text-black';
            }

            return `<span class="${bg} ${text} text-[10px] font-bold px-2 py-0.5 rounded-sm uppercase">${badge}</span>`;
        }).join('');

        return `
        <div class="bg-white p-2 rounded-sm shadow-sm h-full flex flex-col group hover:shadow-lg transition-all border border-gray-100 relative">
            <a href="?view=detail&id=${product._id || product.id}">
                <div class="relative w-full aspect-square overflow-hidden mb-2">
                    <img src="${product.image}"
                        class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        alt="${product.name}">
                    <img src="${product.hoverImage || product.image}"
                        class="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-all duration-500 ease-in-out group-hover:scale-110"
                        alt="${product.name} Hover">
                    
                    <!-- Quick View Button -->
                    <button 
                        onclick="event.preventDefault(); event.stopPropagation(); openQuickView('${product._id || product.id}')"
                        class="absolute top-2 right-2 w-9 h-9 bg-white rounded-full flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-all hover:bg-gray-100 z-10"
                        title="Xem nhanh">
                        <i class="fas fa-eye text-gray-700 text-sm"></i>
                    </button>
                </div>
            </a>
            <div class="flex flex-col gap-2 flex-1">
                <a href="?view=detail&id=${product._id || product.id}" class="text-[12px] font-medium text-gray-800 line-clamp-2 min-h-[36px] hover:text-blue-700 transition-colors">
                    ${product.name}
                </a>

                <div class="flex items-center gap-2">
                    ${badgesHtml}
                </div>

                <div class="flex items-center justify-between mt-auto pt-2">
                    <span class="text-sm font-bold text-black">${product.price}</span>
                    <button class="hover:bg-gray-100 p-1.5 rounded-full transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18"
                            viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                            stroke-linecap="round" stroke-linejoin="round" class="text-gray-600">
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

    private renderFeaturedSection(products: Product[]): string {
        const slides = products.map(p => `
            <div class="swiper-slide">
                ${this.renderProductCard(p)}
            </div>
        `).join('');

        return `
        <section class="w-[1200px] mx-auto mt-10 font-sans h-auto">
            <div class="w-full h-auto">
                <a href="index.html">
                     <img src="./public/img/02_-_khung_sale_pc_-_1800x450.png" alt="Khung Sale"
                        class="w-full object-cover rounded-t-lg h-full">
                </a>
            </div>

            <div class="w-full py-10 px-6 relative bg-[linear-gradient(to_right,#416B99,#DDE4F6,#76A9D4,#4373AB)]">
                <div class="swiper airflexSwiper !pb-12">
                    <div class="swiper-wrapper">
                        ${slides}
                    </div>
                    <div class="swiper-pagination !bottom-0"></div>
                </div>

                <div class="flex justify-center mt-2">
                    <button
                        class="bg-black text-white text-[11px] font-bold px-8 py-2.5 rounded-md hover:bg-gray-800 transition-colors uppercase flex items-center gap-2">
                        Xem tất cả
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none"
                            stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                            <path d="m9 18 6-6-6-6" />
                        </svg>
                    </button>
                </div>
            </div>
        </section>
        `;
    }

    private renderNewArrivalsSection(products: Product[]): string {
        const productGrid = products.map(p => this.renderProductCard(p)).join('');

        return `
        <section class="w-[1200px] mx-auto mt-8 px-4 lg:px-0">
            <div class="w-full h-auto mx-auto mb-8">
                 <img src="./public/img/banner2.png" class="w-full object-cover">
            </div>
            <div class="grid grid-cols-4 gap-3">
                ${productGrid}
            </div>
             <div class="flex justify-center mt-10">
                <button class="bg-black text-white text-[11px] font-bold px-8 py-2.5 rounded-md hover:bg-gray-800 transition-colors uppercase flex items-center gap-2">
                    Xem tất cả »
                </button>
            </div>
        </section>
        `;
    }

    private renderSaleSection(products: Product[]): string {
        const createCard = (p: Product) => `
             <a href="?view=detail&id=${p._id || p.id}" class="bg-white p-3 rounded-lg shadow-sm h-full flex flex-col cursor-pointer group hover:shadow-md transition-all border border-gray-100 block">
                <div class="relative w-full aspect-square overflow-hidden mb-3 rounded-md">
                    <img src="${p.image}" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110">
                     <img src="${p.hoverImage}" class="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-all duration-500 ease-in-out group-hover:scale-110">
                    <div class="absolute top-2 right-2 bg-[#D32F2F] text-white text-[12px] font-bold px-2 py-1 rounded-md">
                        ${p.discount}
                    </div>
                </div>
                <div class="flex flex-col gap-1 flex-1">
                    <h3 class="text-[15px] font-normal text-black line-clamp-2 leading-tight mb-1 min-h-[40px]">
                        ${p.name}
                    </h3>
                    <div class="flex">
                         <span class="text-red-500 text-[11px] font-medium px-2 py-0.5 rounded-md border border-red-500">Sale</span>
                    </div>
                    <div class="flex items-center justify-between mt-2">
                        <div class="flex items-baseline gap-1">
                            <span class="text-[16px] font-bold text-[#D0021B]">${p.price}</span>
                             <span class="text-[12px] line-through text-gray-400 font-medium">${p.originalPrice}</span>
                        </div>
                        <button class="rounded-full p-1 hover:bg-gray-100 transition-colors">
                             <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
                                fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
                                stroke-linejoin="round" class="text-gray-700">
                                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                                <path d="M3 6h18" />
                                <path d="M16 10a4 4 0 0 1-8 0" />
                            </svg>
                        </button>
                    </div>
                    <div class="mt-3">
                         <p class="text-[13px] text-gray-700 mb-1 font-medium">Đã bán ${p.soldCount} sản phẩm</p>
                        <div class="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
                             <div class="h-full bg-sold-gradient rounded-full transition-all duration-500 ease-out"
                                style="width: ${p.salePercentage}%; background-blend-mode: overlay;"></div>
                        </div>
                    </div>
                </div>
            </a>
        `;

        let content = '';
        if (products.length > 5) {
            // Swiper Layout
            const slides = products.map(p => `<div class="swiper-slide">${createCard(p)}</div>`).join('');
            content = `
                 <div class="swiper outletSwiper overflow-hidden !pb-10">
                     <div class="swiper-wrapper">
                         ${slides}
                     </div>
                     <div class="swiper-pagination"></div>
                 </div>
             `;
        } else {
            // Grid Layout (Standard)
            content = `
                 <div class="grid grid-cols-5 gap-3 mb-8">
                     ${products.map(p => createCard(p)).join('')}
                 </div>
             `;
        }

        return `
         <section class="w-full pb-12">
            <div class="w-[1200px] mx-auto mt-10">
                <div class="w-full h-auto">
                    <img src="./public/img/bannerOutlet.png" alt="Banner Outlet" class="w-full object-cover">
                </div>
                <div class="w-full py-10 px-6 bg-combined-gold">
                    ${content}
                     <div class="flex justify-center mt-4">
                        <button class="bg-black text-white text-[11px] font-bold px-10 py-3 rounded hover:bg-gray-900 transition-all uppercase tracking-widest">
                            Xem tất cả »
                        </button>
                    </div>
                </div>
            </div>
        </section>
        `;
    }

    private renderCategoryGrid(title: string, products: Product[]): string {
        const createProductCard = (p: Product) => `
             <a href="?view=detail&id=${p._id || p.id}" class="group block cursor-pointer">
                <div class="relative aspect-[3/4] overflow-hidden mb-2">
                    <div class="absolute top-2 left-2 z-10 bg-[#0052cc] text-white text-[9px] px-1.5 py-0.5 font-bold uppercase">New</div>
                    <img src="${p.image}" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105">
                </div>
                <h3 class="text-[12px] text-gray-700 line-clamp-2 h-[32px]">${p.name}</h3>
                <div class="flex items-center justify-between mt-1">
                    <p class="text-[14px] font-bold text-black">${p.price}</p>
                    <button class="p-1.5 border border-gray-100 rounded-full hover:bg-black hover:text-white transition-all">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></svg>
                    </button>
                </div>
            </a>
        `;

        let productsHtml = '';
        
        if (products.length > 3) {
            // Use Swiper for more than 3 products
            const slides = products.map(p => `
                <div class="swiper-slide">
                    ${createProductCard(p)}
                </div>
            `).join('');
            
            const swiperClass = `categorySwiper-${title.replace(/\s+/g, '-').toLowerCase()}`;
            
            productsHtml = `
                <div class="swiper ${swiperClass} !pb-8">
                    <div class="swiper-wrapper">
                        ${slides}
                    </div>
                    <div class="swiper-pagination"></div>
                </div>
            `;
        } else {
            // Use Grid for 3 or fewer products
            productsHtml = `
                <div class="grid grid-cols-3 gap-3">
                    ${products.map(p => createProductCard(p)).join('')}
                </div>
            `;
        }

        return `
         <div class="bg-white p-5 shadow-sm rounded-sm">
             <div class="flex items-center justify-between mb-6">
                <h2 class="text-[18px] font-bold uppercase pl-3 border-l-[4px] border-black leading-none">${title}</h2>
                <a href="#" class="border border-black text-black text-[11px] font-bold px-4 py-1.5 uppercase hover:bg-black hover:text-white transition-all">Xem tất cả »</a>
            </div>
            ${productsHtml}
         </div>
        `;
    }

    private renderComboSection(combos: Combo[]): string {
        const comboHtml = combos.map(c => `
             <div class="group cursor-pointer relative overflow-hidden bg-gray-100 shadow-md">
                <div class="w-full aspect-[3/4] overflow-hidden">
                    <img src="${c.image}" alt="${c.name}" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                </div>
                <button class="absolute bottom-5 right-5 bg-black text-white w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 transform translate-y-12 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 shadow-2xl z-10 hover:bg-gray-800">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" />
                    </svg>
                </button>
                <div class="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
            </div>
        `).join('');

        return `
        <section class="w-full bg-white pb-20">
            <div class="container mx-auto px-4 py-12 w-[1200px]">
                <h2 class="text-[22px] font-black uppercase mb-8 text-black tracking-tight">COMBO MIX & MATCH ĐÚNG CHUẨN</h2>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                    ${comboHtml}
                </div>
                <div class="flex justify-center">
                    <a href="#" class="border border-gray-400 text-black text-[14px] font-bold px-10 py-3 uppercase hover:bg-black hover:text-white hover:border-black transition-all duration-300 tracking-widest shadow-sm">
                        Xem tất cả combo
                    </a>
                </div>
            </div>
        </section>
        `;
    }

    private renderQuickViewModal(): string {
        return `
            <!-- Quick View Modal -->
            <div id="quickViewModal" class="fixed inset-0 z-[9999] hidden">
                <div class="absolute inset-0 bg-black/70 backdrop-blur-sm" onclick="closeQuickView()"></div>
                <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-lg shadow-2xl">
                    <button onclick="closeQuickView()" class="absolute top-4 right-4 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg hover:bg-gray-100 transition-colors z-10">
                        <i class="fas fa-times text-gray-700"></i>
                    </button>
                    
                    <div id="quickViewContent" class="p-8">
                        <div class="flex items-center justify-center py-20">
                            <i class="fas fa-spinner fa-spin text-4xl text-gray-400"></i>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    public bindEvents(): void {
        this.sharedComponents.bindEvents();
    }
}
