import { ProductModel } from "../models/ProductModel.js";

export class SharedComponents {
    private productModel: ProductModel;

    constructor() {
        this.productModel = new ProductModel();
    }

    renderHeader(categories: any[] = []): string {
        const renderDropdown = (children: any[]) => {
            if (!children || children.length === 0) return '';
            return `
                <div class="absolute top-full left-0 bg-white shadow-lg py-3 min-w-[200px] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-[60] border-t-2 border-black transform translate-y-2 group-hover:translate-y-0 text-left">
                    <ul class="flex flex-col">
                        ${children.map(child => `
                            <li class="relative group/sub px-4 py-2 hover:bg-gray-50 flex items-center justify-between">
                                <a href="?view=products&category=${child.slug || child.id}" class="text-gray-800 hover:text-black font-medium text-[12px] w-full uppercase">
                                    ${child.name}
                                </a>
                                ${child.children && child.children.length > 0 ? `
                                    <svg class="w-2.5 h-2.5 text-gray-400 group-hover/sub:text-black" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6"/></svg>
                                    <div class="absolute left-full top-0 bg-white shadow-lg py-3 min-w-[200px] opacity-0 invisible group-hover/sub:opacity-100 group-hover/sub:visible transition-all duration-300 border-t-2 border-black">
                                         <ul class="flex flex-col">
                                            ${child.children.map((sub: any) => `
                                                <li class="px-4 py-2 hover:bg-gray-50">
                                                     <a href="?view=products&category=${sub.slug || sub.id}" class="text-gray-800 hover:text-black font-medium text-[12px] uppercase blocks">
                                                        ${sub.name}
                                                    </a>
                                                </li>
                                            `).join('')}
                                         </ul>
                                    </div>
                                ` : ''}
                            </li>
                        `).join('')}
                    </ul>
                </div>
            `;
        };


        const normalize = (str: string) => {
            return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
        };

      
        const findOrGroup = (name: string, slug: string, keywords: string[], fallbackChildren: any[] = []): any => {
            const normalizedName = normalize(name);
            const normalizedSlug = normalize(slug);

        
            const findRecursive = (cats: any[]): any => {
                for (const c of cats) {
                    if (!c.name) continue;
                    const cNorm = normalize(c.name);
                    if (cNorm === normalizedName || (c.slug && normalize(c.slug) === normalizedSlug)) {
                        return c;
                    }
                    if (c.children && c.children.length > 0) {
                        const found = findRecursive(c.children);
                        if (found) return found;
                    }
                }
                return null;
            };

     
            let cat = findRecursive(categories);

       
            let children: any[] = (cat && cat.children && cat.children.length > 0) ? [...cat.children] : [];

    
            if (!cat || children.length === 0) {
        
                const flatten = (cats: any[], depth = 0): any[] => {
                    if (depth > 20) return [];
                    let res: any[] = [];
                    for (const c of cats) {
                        res.push(c);
                        if (c.children && c.children.length > 0) {
                            res = res.concat(flatten(c.children, depth + 1));
                        }
                    }
                    return res;
                };

                const allNodes = flatten(categories);
                const keywordMatches = allNodes.filter(c => {
                    const cName = normalize(c.name || '');
                    const cSlug = normalize(c.slug || '');
                    if (cat && c.id === cat.id) return false;

                    return keywords.some(k => {
                        const kNorm = normalize(k);
                        return cName.includes(kNorm) || cSlug.includes(kNorm);
                    });
                });
                children = [...children, ...keywordMatches];
            }

            const uniqueChildrenMap = new Map();
            children.forEach(c => {
                if (c.id) uniqueChildrenMap.set(c.id, c);
                else uniqueChildrenMap.set(c.name, c);
            });
            children = Array.from(uniqueChildrenMap.values());
            if (children.length === 0 && fallbackChildren.length > 0) {
                if (!cat) children = fallbackChildren;
            }

            if (children.length > 0) {
                if (cat) {
                    return { ...cat, children: children };
                }
                // Return virtual parent
                return { name: name.toUpperCase(), slug: slug, children: children };
            }

            return cat || null;
        };
        const aoNamFallbacks = [
            { id: 'f1', name: 'Áo Thun', slug: 'ao-thun' },
            { id: 'f2', name: 'Áo Polo', slug: 'ao-polo' },
            { id: 'f3', name: 'Áo Khoác', slug: 'ao-khoac' },
            { id: 'f4', name: 'Áo Sơ Mi', slug: 'ao-so-mi' }
        ];
        const quanNamFallbacks = [
            { id: 'f5', name: 'Quần Dài', slug: 'quan-dai' },
            { id: 'f6', name: 'Quần Short', slug: 'quan-short' },
            { id: 'f7', name: 'Quần Jean', slug: 'quan-jean' }
        ];
        const phuKienFallbacks = [
            { id: 'f8', name: 'Nón', slug: 'non' },
            { id: 'f9', name: 'Vớ', slug: 'vo' },
            { id: 'f10', name: 'Thắt Lưng', slug: 'that-lung' }
        ];
        const collectionFallbacks = [
            { id: 'f11', name: 'Spring 2024', slug: 'spring-2024' },
            { id: 'f12', name: 'Summer Vibes', slug: 'summer-vibes' }
        ];

        const topLevelCategories = categories.filter((cat: any) => !cat.parentId || cat.parentId === null);
        const productDropdownHtml = renderDropdown(topLevelCategories.length > 0 ? topLevelCategories : aoNamFallbacks.concat(quanNamFallbacks));

        const aoNamCategory = findOrGroup('áo nam', 'ao-nam', [
            'áo', 'ao', 'top', 'shirt', 'jacket', 'hoodie', 'sweater', 'blazer', 'vest', 'tank'
        ], aoNamFallbacks);
        const aoNamDropdownHtml = aoNamCategory ? renderDropdown(aoNamCategory.children) : '';

        const quanNamCategory = findOrGroup('quần nam', 'quan-nam', [
            'quần', 'quan', 'pant', 'trousers', 'jean', 'short', 'kaki', 'jogger', 'boxer', 'underwear'
        ], quanNamFallbacks);
        const quanNamDropdownHtml = quanNamCategory ? renderDropdown(quanNamCategory.children) : '';

        const phuKienCategory = findOrGroup('phụ kiện', 'phu-kien', [
            'nón', 'vớ', 'tất', 'thắt lưng', 'ví', 'balo', 'túi', 'non', 'vo', 'that lung', 'hat', 'sock', 'belt', 'wallet', 'bag', 'sandal', 'giày', 'dep'
        ], phuKienFallbacks);
        const phuKienDropdownHtml = phuKienCategory ? renderDropdown(phuKienCategory.children) : '';

        const collectionCategory = findOrGroup('collection', 'collection', ['collection', 'bộ sưu tập', 'bo suu tap', 'spring', 'summer', 'winter', 'autumn', 'thu dong', 'xuan he'], collectionFallbacks);
        const collectionDropdownHtml = collectionCategory ? renderDropdown(collectionCategory.children) : '';


        return `
        <div class="w-full h-auto fixed top-0 left-0 z-[1000] bg-white shadow-sm font-sans">
            <div class="overflow-hidden bg-white border-b h-[40px] flex items-center">
                <div class="flex w-max animate-marquee whitespace-nowrap">
                    <span class="text-[12px] font-bold uppercase px-4">
                        🔥 Năm Mới - Cửa Hàng Mới - 160STORE Khai Trương Vũng Tàu VOUCHER 10% TỐI ĐA 10K VOUCHER 20K ĐƠN TỪ
                        499K VOUCHER 50K ĐƠN TỪ 749K VOUCHER 80K ĐƠN TỪ 999K 🚛FREESHIP ĐƠN TỪ 399K
                    </span>
                    <span class="text-[12px] font-bold uppercase px-4">
                         🔥 Năm Mới - Cửa Hàng Mới - 160STORE Khai Trương Vũng Tàu VOUCHER 10% TỐI ĐA 10K VOUCHER 20K ĐƠN TỪ
                        499K VOUCHER 50K ĐƠN TỪ 749K VOUCHER 80K ĐƠN TỪ 999K 🚛FREESHIP ĐƠN TỪ 399K
                    </span>
                </div>
            </div>

            <header class="w-full h-[75px] bg-[#1a1a1a] flex justify-center items-center">
                <div class="w-[1200px] flex items-center justify-between gap-6 px-4 lg:px-0">
                    <div class="lg:hidden block text-white">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"
                            stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <line x1="4" x2="20" y1="12" y2="12" />
                            <line x1="4" x2="20" y1="6" y2="6" />
                            <line x1="4" x2="20" y1="18" y2="18" />
                        </svg>
                    </div>

                    <div class="w-[160px] h-[35px]">
                        <a href="index.html">
                              <img src="./public/img/logo-160.png" alt="Logo 160Store" class="w-full h-full object-contain" />
                        </a>
                    </div>

                    <div class="flex-1 max-w-[580px] relative lg:block hidden">
                        <input type="text" id="search-input" class="w-full bg-white h-[40px] px-4 rounded border-none outline-none"
                            placeholder="Tìm kiếm..." autocomplete="off" />
                        <div
                            class="active:scale-90 absolute w-[60px] bg-[#1a1a1a] h-[34px] rounded right-[3px] top-[3px] flex justify-center items-center cursor-pointer">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
                                stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <circle cx="11" cy="11" r="8" />
                                <path d="m21 21-4.3-4.3" />
                            </svg>
                        </div>
                        <!-- Search Results Dropdown -->
                        <div id="search-results" class="absolute top-11 left-0 w-full bg-white shadow-xl rounded-b-md z-[100] max-h-[400px] overflow-y-auto hidden border border-gray-100">
                        </div>
                    </div>

                    <div class="flex items-center gap-6 text-white">
                        <div class="flex flex-col justify-center items-center gap-1 cursor-pointer">
                            <a href="?view=lookup" class="flex flex-col items-center gap-1">
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                    <polyline points="14 2 14 8 20 8"></polyline>
                                    <line x1="16" y1="13" x2="8" y2="13"></line>
                                    <line x1="16" y1="17" x2="8" y2="17"></line>
                                    <polyline points="10 9 9 9 8 9"></polyline>
                                </svg>
                                <span class="text-sm hidden lg:block">Tra cứu</span>
                            </a>
                        </div>

                        <div class="flex flex-col justify-center items-center gap-1 cursor-pointer">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                                <circle cx="12" cy="10" r="3" />
                            </svg>
                            <span class="text-sm hidden lg:block">Cửa hàng</span>
                        </div>

                            ${(() => {
                const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
                const userStr = localStorage.getItem('user');
                const user = (userStr && userStr !== 'undefined') ? JSON.parse(userStr) : {};
                if (isAuthenticated) {
                    return `
                                        <div class="relative group cursor-pointer" id="user-menu-btn">
                                            <div class="flex flex-col justify-center items-center gap-1">
                                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                                                    <circle cx="12" cy="7" r="4"></circle>
                                                </svg>
                                                <span class="text-sm hidden lg:block font-bold">${user.name || 'Tài khoản'}</span>
                                            </div>
                                            <!-- Dropdown Menu -->
                                            <div id="user-menu-dropdown" class="absolute top-full right-0 mt-2 w-48 bg-white text-black shadow-lg rounded-sm py-2 opacity-0 invisible transition-all duration-200 z-[1001] border border-gray-100">
                                                <div class="px-4 py-3 border-b border-gray-100 bg-gray-50">
                                                    <p class="text-sm font-bold truncate">${user.name}</p>
                                                    <p class="text-xs text-gray-500 truncate">${user.email}</p>
                                                </div>
                                                <a href="?view=profile" class="block px-4 py-2 hover:bg-gray-100 text-sm">Thông tin tài khoản</a>
                                                <a href="?view=order-history" class="block px-4 py-2 hover:bg-gray-100 text-sm">Lịch sử đơn hàng</a>
                                                <div class="border-t border-gray-100 my-1"></div>
                                                <a href="#" id="btn-logout" class="block px-4 py-2 hover:bg-gray-100 text-sm text-red-600 font-bold">Đăng xuất</a>
                                            </div>
                                        </div>
                                    `;
                } else {
                    return `
                                        <div class="flex flex-col justify-center items-center gap-1 cursor-pointer">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"
                                                stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                                <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                                                <circle cx="12" cy="7" r="4" />
                                            </svg>
                                            <a href="?view=login">
                                                <span class="text-sm hidden lg:block">Đăng nhập</span>
                                            </a>
                                        </div>
                                    `;
                }
            })()}

                        <div class="flex flex-col justify-center items-center gap-1 relative cursor-pointer">
                             <a href="?view=cart" class="flex flex-col items-center">
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"
                                    fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
                                    stroke-linejoin="round">
                                    <circle cx="8" cy="21" r="1" />
                                    <circle cx="19" cy="21" r="1" />
                                    <path
                                        d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
                                </svg>
                                <span class="text-sm hidden lg:block">Giỏ hàng</span>
                                <span id="cart-count"
                                    class="absolute bg-white size-4 flex justify-center items-center text-[#1a1a1a] text-[10px] font-bold rounded-full -top-1 right-[10px]">
                                    ${JSON.parse(localStorage.getItem('cart') || '[]').length}
                                </span>
                            </a>
                        </div>

                    </div>
                </div>
            </header>

            <nav class="w-full bg-white border-b border-gray-200 shadow-sm relative z-50 font-sans">
                <div class="container mx-auto px-4">
                    <ul class="flex justify-center items-center h-[60px] gap-6 text-[13px] font-bold text-gray-900 tracking-wide uppercase">
                         <li class="relative flex items-center gap-1 cursor-pointer hover:text-gray-600">
                            <span>🔎 HÀNG MỚI</span>
                            <span class="absolute -top-3 -right-6 text-[10px] text-red-600 bg-white px-1 font-extrabold">New</span>
                        </li>
                        <li class="relative group flex items-center gap-1 cursor-pointer py-5 hover:text-gray-600 h-full">
                            <a href="?view=products" class="flex items-center gap-1 h-full">
                                <span>SẢN PHẨM</span>
                                <svg class="w-3 h-3 group-hover:rotate-180 transition-transform duration-200"
                                    xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                    stroke-width="3">
                                    <path d="m6 9 6 6 6-6" />
                                </svg>
                            </a>
                            ${productDropdownHtml}
                         </li>
                         <li class="relative group flex items-center gap-1 cursor-pointer py-5 hover:text-gray-600 h-full">
                             <a href="?view=products&category=ao-nam" class="flex items-center gap-1 h-full">
                                <span>ÁO NAM</span>
                                <svg class="w-3 h-3 group-hover:rotate-180 transition-transform duration-200"
                                    xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                    stroke-width="3">
                                    <path d="m6 9 6 6 6-6" />
                                </svg>
                            </a>
                            ${aoNamDropdownHtml}
                        </li>
                         <li class="relative group flex items-center gap-1 cursor-pointer py-5 hover:text-gray-600 h-full">
                            <a href="?view=products&category=quan-nam" class="flex items-center gap-1 h-full">
                                <span>QUẦN NAM</span>
                                <svg class="w-3 h-3 group-hover:rotate-180 transition-transform duration-200"
                                    xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                    stroke-width="3">
                                    <path d="m6 9 6 6 6-6" />
                                </svg>
                            </a>
                             ${quanNamDropdownHtml}
                        </li>
                         <li class="relative group flex items-center gap-1 cursor-pointer py-5 hover:text-gray-600 h-full">
                             <a href="?view=products&category=phu-kien" class="flex items-center gap-1 h-full">
                                <span>PHỤ KIỆN</span>
                                <svg class="w-3 h-3 group-hover:rotate-180 transition-transform duration-200"
                                    xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                    stroke-width="3">
                                    <path d="m6 9 6 6 6-6" />
                                </svg>
                            </a>
                             ${phuKienDropdownHtml}
                        </li>
                        <li class="cursor-pointer hover:text-gray-600 py-5">ĐỒ ĐÔNG</li>
                        <li class="relative flex items-center gap-1 cursor-pointer py-5">
                            <span class="text-red-600 font-bold">OUTLET</span>
                            <span class="absolute top-3 -right-8 text-[10px] text-red-600 bg-white px-1 font-extrabold">-50%</span>
                        </li>
                         <li class="relative group flex items-center gap-1 cursor-pointer py-5 hover:text-gray-600 h-full">
                             <a href="products.html?category=collection" class="flex items-center gap-1 h-full">
                                 <span>COLLECTION</span>
                                <svg class="w-3 h-3 group-hover:rotate-180 transition-transform duration-200"
                                    xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                    stroke-width="3">
                                    <path d="m6 9 6 6 6-6" />
                                </svg>
                            </a>
                            ${collectionDropdownHtml}
                        </li>
                        <li class="cursor-pointer hover:text-gray-600 py-5">JEANS</li>
                        <li class="cursor-pointer hover:text-gray-600 py-5">TIN THỜI TRANG</li>
                    </ul>
                </div>
            </nav>
        </div>
        `;
    }

    renderFooter(): string {
        return `
        <footer class="bg-black text-white pt-10 pb-6 border-t border-gray-800 font-sans w-full">
            <div class="container mx-auto px-4 max-w-[1200px]">
                <div class="flex flex-col lg:flex-row items-center justify-between gap-6 mb-8">
                     <h3 class="text-[16px] font-bold uppercase tracking-wide">ĐĂNG KÝ NHẬN TIN</h3>
                    <div class="flex w-full max-w-md h-[40px]">
                        <input type="email" placeholder="Email" class="flex-1 bg-white text-black px-3 text-[14px] outline-none placeholder-gray-500" />
                        <button class="bg-black text-white border border-white px-6 text-[13px] font-bold uppercase flex items-center gap-2 hover:bg-white hover:text-black transition-colors duration-300">
                             <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                            Đăng ký
                        </button>
                    </div>
                     <div class="flex gap-3">
                        <a href="#" class="w-8 h-8 bg-[#0068FF] rounded flex items-center justify-center hover:opacity-80 transition-opacity">
                            <span class="font-bold text-[10px]">Zalo</span>
                        </a>
                        <a href="#" class="w-8 h-8 bg-[#FF0000] rounded flex items-center justify-center hover:opacity-80 transition-opacity">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
                                <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z" />
                            </svg>
                        </a>
                        <a href="#" class="w-8 h-8 bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-500 rounded flex items-center justify-center hover:opacity-80 transition-opacity">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                            </svg>
                        </a>
                        <a href="#" class="w-8 h-8 bg-[#1877F2] rounded flex items-center justify-center hover:opacity-80 transition-opacity">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
                                <path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z" />
                            </svg>
                        </a>
                    </div>
                </div>

                <hr class="border-gray-800 mb-10" />

                 <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 text-[13px] text-gray-300">
                     <div>
                        <h4 class="text-white text-[14px] font-bold uppercase mb-4">GIỚI THIỆU</h4>
                         <div class="flex flex-col gap-3">
                            <p class="font-bold text-white leading-relaxed">160STORE - Chuỗi Phân Phối Thời Trang Nam Chuẩn Hiệu</p>
                            <p class="flex items-center gap-2"><span>📱</span> 02871006789</p>
                            <p class="flex items-center gap-2"><span>✉️</span> cs@160store.com</p>
                            <p class="flex items-center gap-2"><span>🕒</span> Giờ mở cửa: 08:30 - 22:00</p>
                            <p class="text-gray-400 italic">🎧 Nhân viên tư vấn phản hồi tin nhắn đến 24:00 (Mỗi ngày)</p>

                             <div class="flex gap-2 mt-2 items-center">
                                <img src="./public/img/bocongthuong.png" alt="Bo Cong Thuong" class="w-auto h-12 object-cover" />
                                <img src="./public/img/dmca.png" alt="DMCA" class="h-8 w-auto object-contain" />
                            </div>
                        </div>
                     </div>
                     <div>
                        <h4 class="text-white text-[14px] font-bold uppercase mb-4">CHÍNH SÁCH</h4>
                        <ul class="flex flex-col gap-2">
                             <li><a href="#" class="hover:text-white transition-colors">• Hướng dẫn đặt hàng</a></li>
                             <li>
                                <div id="policy-toggle" class="flex items-center justify-between cursor-pointer hover:text-white transition-colors">
                                     <span class="flex items-center gap-2"><span class="text-[6px]">●</span> Chính sách</span>
                                      <svg id="policy-arrow" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" class="transition-transform duration-300">
                                        <path d="M6 9l6 6 6-6" />
                                    </svg>
                                </div>
                                <ul id="policy-content" class="pl-5 mt-2 flex flex-col gap-2 max-h-0 opacity-0 overflow-hidden transition-all duration-300 ease-in-out">
                                    <li><a href="#" class="hover:text-white block">• Chính Sách Ưu Đãi Sinh Nhật</a></li>
                                    <li><a href="#" class="hover:text-white block">• Chính Sách Khách Hàng Thân Thiết</a></li>
                                    <li><a href="#" class="hover:text-white block">• Chính Sách Giao Hàng</a></li>
                                    <li><a href="#" class="hover:text-white block">• Chính Sách Bảo Mật</a></li>
                                    <li><a href="#" class="hover:text-white block">• Chính Sách Đổi Hàng Và Bảo Hành</a></li>
                                </ul>
                             </li>
                        </ul>
                     </div>
                      <div>
                        <h4 class="text-white text-[14px] font-bold uppercase mb-4">ĐỊA CHỈ CỬA HÀNG (24 CH)</h4>
                        <div class="flex flex-col gap-4">
                             <div><strong class="text-white block mb-1">📍 HỒ CHÍ MINH (13 CH)</strong><p>274 Ba Cu, Phường Vũng Tàu, TP.HCM</p></div>
                             <div><strong class="text-white block mb-1">📍 HÀ NỘI (2 CH)</strong><p>Số 26 Phố Lê Đại Hành, Phường Hai Bà Trưng, TP.Hà Nội</p></div>
                             <a href="#" class="text-white font-bold underline mt-2 text-[12px] uppercase hover:text-gray-400">Xem tất cả cửa hàng</a>
                        </div>
                     </div>
                     <div>
                         <h4 class="text-white text-[14px] font-bold uppercase mb-4">PHƯƠNG THỨC THANH TOÁN</h4>
                        <div class="flex gap-3 items-center flex-wrap">
                            <span class="font-bold text-white border border-gray-600 px-2 py-1 rounded">ShopeePay</span>
                             <span class="font-bold text-[#005BAA] bg-white px-2 py-1 rounded">VNPAY</span>
                            <span class="font-bold text-white border border-gray-600 px-2 py-1 rounded">COD</span>
                        </div>
                     </div>
                 </div>
                 <div class="border-t border-gray-800 mt-10 pt-6 text-center text-[12px] text-gray-500 uppercase tracking-widest">
                    BẢN QUYỀN THUỘC VỀ 160STORE
                </div>
            </div>
        </footer>
        `;
    }
    bindEvents(): void {
        const policyToggle = document.getElementById('policy-toggle');
        const policyContent = document.getElementById('policy-content');
        const policyArrow = document.getElementById('policy-arrow');

        if (policyToggle && policyContent && policyArrow) {
            policyToggle.addEventListener('click', (e) => {
                e.preventDefault();
                const isExpanded = policyContent.style.maxHeight !== '0px' && policyContent.style.maxHeight !== '';

                if (isExpanded) {
                    policyContent.style.maxHeight = '0px';
                    policyContent.style.opacity = '0';
                    policyArrow.style.transform = 'rotate(0deg)';
                } else {
                    policyContent.style.maxHeight = policyContent.scrollHeight + 'px';
                    policyContent.style.opacity = '1';
                    policyArrow.style.transform = 'rotate(180deg)';
                }
            });
        }
        const searchInput = document.getElementById('search-input') as HTMLInputElement;
        const searchResults = document.getElementById('search-results');

        if (searchInput && searchResults) {
            let debounceTimer: any;

            searchInput.addEventListener('input', async (e) => {
                const keyword = (e.target as HTMLInputElement).value.trim();

                clearTimeout(debounceTimer);
                debounceTimer = setTimeout(async () => {
                    if (keyword.length < 2) {
                        searchResults.classList.add('hidden');
                        searchResults.innerHTML = '';
                        return;
                    }

                    // Ensure products are loaded
                    await this.productModel.initialize();
                    const allProducts = this.productModel.getAllProducts();

                    // Filter products
                    const normalizedKeyword = keyword.toLowerCase();
                    const filtered = allProducts.filter(p =>
                        p.name.toLowerCase().includes(normalizedKeyword)
                    );

                    // Render results
                    if (filtered.length > 0) {
                        searchResults.classList.remove('hidden');
                        searchResults.innerHTML = filtered.map(p => `
                            <a href="?view=detail&id=${p.id}" class="flex items-center gap-3 p-3 hover:bg-gray-50 border-b border-gray-100 last:border-none transition-colors">
                                <img src="${p.image}" alt="${p.name}" class="w-10 h-10 object-cover rounded-sm border border-gray-200">
                                <div class="flex-1">
                                    <h4 class="text-[13px] font-medium text-gray-800 line-clamp-1">${p.name}</h4>
                                    <span class="text-[12px] font-bold text-black">${p.price}</span>
                                </div>
                            </a>
                        `).join('');
                    } else {
                        searchResults.classList.remove('hidden');
                        searchResults.innerHTML = `
                            <div class="p-4 text-center text-sm text-gray-500">
                                Không tìm thấy sản phẩm nào cho "${keyword}"
                            </div>
                        `;
                    }
                }, 300); // 300ms debounce
            });

            // Handle "Enter" key press
            searchInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    const keyword = searchInput.value.trim();
                    if (keyword) {
                        window.location.href = `?view=products&search=${encodeURIComponent(keyword)}`;
                    }
                }
            });

            // Handle Search Icon Click (assuming the icon is the active-scale div)
            const searchIcon = searchInput.nextElementSibling as HTMLElement;
            if (searchIcon) {
                searchIcon.addEventListener('click', () => {
                    const keyword = searchInput.value.trim();
                    if (keyword) {
                        window.location.href = `?view=products&search=${encodeURIComponent(keyword)}`;
                    }
                });
            }

            // Close search results when clicking outside
            document.addEventListener('click', (e) => {
                const target = e.target as HTMLElement;
                if (!searchInput.contains(target) && !searchResults.contains(target)) {
                    searchResults.classList.add('hidden');
                }
            });

        }

        // User Menu Dropdown Toggle
        const userMenuBtn = document.getElementById('user-menu-btn');
        const userMenuDropdown = document.getElementById('user-menu-dropdown');

        if (userMenuBtn && userMenuDropdown) {
            userMenuBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const isHidden = userMenuDropdown.classList.contains('invisible');
                if (isHidden) {
                    userMenuDropdown.classList.remove('invisible', 'opacity-0');
                } else {
                    userMenuDropdown.classList.add('invisible', 'opacity-0');
                }
            });

            // Close dropdown when clicking outside
            document.addEventListener('click', (e) => {
                if (!userMenuBtn.contains(e.target as Node) && !userMenuDropdown.contains(e.target as Node)) {
                    userMenuDropdown.classList.add('invisible', 'opacity-0');
                }
            });
        }

        // Logout Handler
        const btnLogout = document.getElementById('btn-logout');
        if (btnLogout) {
            btnLogout.addEventListener('click', (e) => {
                e.preventDefault();
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                localStorage.removeItem('isAuthenticated');
                window.location.href = '?view=login';
            });
        }
    }
}
