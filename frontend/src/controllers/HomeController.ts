import { ProductModel } from "../models/ProductModel.js";
import { VoucherModel } from "../models/VoucherModel.js";
import { CategoryModel } from "../models/CategoryModel.js";
import { HomeView } from "../views/HomeView.js";
import { API_BASE_URL } from "../config.js";

declare const Swiper: any;

export class HomeController {
    private model: ProductModel;
    private voucherModel: VoucherModel;
    private categoryModel: CategoryModel;
    private view: HomeView;

    constructor() {
        this.model = new ProductModel();
        this.voucherModel = new VoucherModel();
        this.categoryModel = new CategoryModel();
        this.view = new HomeView();
    }

    async init(): Promise<void> {
        await Promise.all([
            this.model.initialize(1, 1000),
            this.voucherModel.initialize(),
            this.categoryModel.fetchAllCategories()
        ]);
        this.render();
    }

    render(): void {
        const featuredProducts = this.model.getAirFlexProducts();
        const newArrivals = this.model.getNewArrivals().slice(0, 8);
        const saleProducts = this.model.getSaleProducts();
        const combos = this.model.getCombos();
        const vouchers = this.voucherModel.getVouchers();
        const categories = this.categoryModel.getAllCategories();

        const targetCategories = [
            "ÁO THUN",
            "ÁO POLO", 
            "ÁO SƠ MI",
            "ÁO KHOÁC",
            "QUẦN TÂY",
            "NÓN"
        ];
        const categoryGrids = targetCategories.map(categoryName => {
            const products = this.model.getProductsByCategory(categoryName).slice(0, 12);
            return {
                title: categoryName,
                products: products
            };
        }).filter(section => section.products.length > 0);

        const app = document.getElementById('app');
        if (app) {
            app.innerHTML = this.view.render(featuredProducts, newArrivals, saleProducts, combos, categoryGrids, vouchers, categories);
            this.view.bindEvents();
            this.initSwiper();
        }
    }

    private initSwiper(): void {
        new Swiper(".mySwiper", {
            spaceBetween: 30,
            centeredSlides: true,
            loop: true,
            speed: 800,
            autoplay: {
                delay: 5000,
                disableOnInteraction: false,
            },
            pagination: {
                el: ".swiper-pagination",
                clickable: true,
            },
            navigation: {
                nextEl: "#nextBtn",
                prevEl: "#prevBtn",
            },
        });
        new Swiper(".airflexSwiper", {
            slidesPerView: 5,
            spaceBetween: 15,
            loop: true,
            autoplay: {
                delay: 4000,
                disableOnInteraction: false,
            },
            pagination: {
                el: ".swiper-pagination",
                clickable: true,
            },
            breakpoints: {
                320: {
                    slidesPerView: 2,
                    spaceBetween: 10,
                },
                768: {
                    slidesPerView: 3,
                    spaceBetween: 15,
                },
                1024: {
                    slidesPerView: 5,
                    spaceBetween: 15,
                },
            },
        });
        new Swiper(".outletSwiper", {
            slidesPerView: 5,
            spaceBetween: 15,
            loop: true,
            autoplay: {
                delay: 4500,
                disableOnInteraction: false,
            },
            pagination: {
                el: ".swiper-pagination",
                clickable: true,
            },
            breakpoints: {
                320: {
                    slidesPerView: 2,
                    spaceBetween: 10,
                },
                768: {
                    slidesPerView: 3,
                    spaceBetween: 15,
                },
                1024: {
                    slidesPerView: 5,
                    spaceBetween: 15,
                },
            },
        });
        new Swiper(".voucherSwiperHome", {
            slidesPerView: 'auto',
            spaceBetween: 20,
            freeMode: true,
            grabCursor: true,
        });
        const categorySwipers = document.querySelectorAll('[class*="categorySwiper-"]');
        categorySwipers.forEach((swiperEl) => {
            const className = Array.from(swiperEl.classList).find(cls => cls.startsWith('categorySwiper-'));
            if (className) {
                new Swiper(`.${className}`, {
                    slidesPerView: 3,
                    spaceBetween: 12,
                    loop: false,
                    pagination: {
                        el: ".swiper-pagination",
                        clickable: true,
                    },
                    breakpoints: {
                        320: {
                            slidesPerView: 1,
                            spaceBetween: 10,
                        },
                        640: {
                            slidesPerView: 2,
                            spaceBetween: 12,
                        },
                        1024: {
                            slidesPerView: 3,
                            spaceBetween: 12,
                        },
                    },
                });
            }
        });
    }
}

(window as any).openQuickView = async (productId: string) => {
    const modal = document.getElementById('quickViewModal');
    const content = document.getElementById('quickViewContent');
    
    if (!modal || !content) return;
    
    modal.classList.remove('hidden');
    content.innerHTML = '<div class="flex items-center justify-center py-20"><i class="fas fa-spinner fa-spin text-4xl text-gray-400"></i></div>';
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/product/${productId}`);
        const result = await response.json();
        
        if (result.success && result.data) {
            const product = result.data;
            console.log('Quick View Product Data:', product);
            content.innerHTML = renderQuickViewContent(product);
            initQuickViewEvents(product);
        }
    } catch (error) {
        console.error('Error loading product:', error);
        content.innerHTML = '<div class="p-8 text-center text-red-500">Không thể tải sản phẩm</div>';
    }
};

(window as any).closeQuickView = () => {
    const modal = document.getElementById('quickViewModal');
    modal?.classList.add('hidden');
};

function renderQuickViewContent(product: any): string {
    console.log('Rendering quick view for:', product);
    
    const variants = product.variantRaw || product.variants || [];
    const mainVariant = variants.find((v: any) => v.isMain) || variants[0] || {};
    
    console.log('Main variant:', mainVariant);
    console.log('All variants:', variants);
    
    const allSizes = mainVariant.sizes || [];
    
    const mainImage = typeof mainVariant.image === 'string' ? mainVariant.image : mainVariant.image?.url;
    let galleryImages: string[] = [];
    
    if (mainVariant.gallery && Array.isArray(mainVariant.gallery) && mainVariant.gallery.length > 0) {
        galleryImages = mainVariant.gallery
            .map((img: any) => typeof img === 'string' ? img : img?.url)
            .filter((url: string) => url && url.trim() !== '');
    }
    
    if (galleryImages.length === 0 && mainVariant.images && Array.isArray(mainVariant.images)) {
        galleryImages = mainVariant.images.filter((url: string) => url && url.trim() !== '');
    }
    
    if (galleryImages.length === 0 && mainImage) {
        galleryImages = [mainImage];
    }
    
    console.log('Gallery images:', galleryImages);
    console.log('Main image:', mainImage);
    
    const displayImage = galleryImages[0] || mainImage || 'https://placehold.co/400';
    
    return `
        <div class="grid grid-cols-2 gap-8">
            <!-- Images -->
            <div>
                <div class="relative aspect-square bg-gray-100 rounded-lg overflow-hidden mb-4">
                    <img id="qv-main-image" src="${displayImage}" class="w-full h-full object-cover" alt="${product.name}">
                    
                    <!-- Navigation arrows for main image -->
                    ${galleryImages.length > 1 ? `
                        <button onclick="prevQuickViewImage()" class="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center shadow-lg hover:bg-white transition-colors">
                            <i class="fas fa-chevron-left text-gray-700"></i>
                        </button>
                        <button onclick="nextQuickViewImage()" class="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center shadow-lg hover:bg-white transition-colors">
                            <i class="fas fa-chevron-right text-gray-700"></i>
                        </button>
                    ` : ''}
                </div>
                
                <!-- Thumbnail gallery -->
                ${galleryImages.length > 1 ? `
                    <div class="grid grid-cols-4 gap-2" id="qv-thumbnails">
                        ${galleryImages.map((img: string, idx: number) => `
                            <button onclick="selectQuickViewImage(${idx})" data-index="${idx}" class="qv-thumb aspect-square bg-gray-100 rounded overflow-hidden border-2 ${idx === 0 ? 'border-black' : 'border-transparent'} hover:border-gray-400 transition-colors">
                                <img src="${img}" class="w-full h-full object-cover" alt="Thumbnail ${idx + 1}" onerror="this.src='https://placehold.co/100'">
                            </button>
                        `).join('')}
                    </div>
                ` : ''}
            </div>
            
            <!-- Info -->
            <div class="flex flex-col">
                <h2 class="text-2xl font-bold text-gray-900 mb-2">${product.name}</h2>
                <div class="text-sm text-gray-500 mb-4">SKU: <span id="qv-sku">${mainVariant.sku || 'N/A'}</span></div>
                
                <div class="flex items-baseline gap-3 mb-6">
                    <span class="text-3xl font-bold text-black">${new Intl.NumberFormat('vi-VN').format(product.priceRaw || product.price)}₫</span>
                    ${product.salePriceRaw > 0 ? `<span class="text-lg text-gray-400 line-through">${new Intl.NumberFormat('vi-VN').format(product.salePriceRaw)}₫</span>` : ''}
                </div>
                
                <!-- Colors/Variants -->
                ${variants.length > 1 ? `
                    <div class="mb-6">
                        <div class="text-sm font-semibold text-gray-700 mb-3">Màu sắc: <span id="qv-selected-color">${mainVariant.color}</span></div>
                        <div class="flex gap-2 flex-wrap">
                            ${variants.map((v: any) => {
                                const vImage = typeof v.image === 'string' ? v.image : v.image?.url;
                                
 
                                let vGallery: string[] = [];
                                if (v.gallery && Array.isArray(v.gallery) && v.gallery.length > 0) {
                                    vGallery = v.gallery
                                        .map((img: any) => typeof img === 'string' ? img : img?.url)
                                        .filter((url: string) => url && url.trim() !== '');
                                }
                                if (vGallery.length === 0 && v.images && Array.isArray(v.images)) {
                                    vGallery = v.images.filter((url: string) => url && url.trim() !== '');
                                }
                                if (vGallery.length === 0 && vImage) {
                                    vGallery = [vImage];
                                }
                                
                                const vSizes = v.sizes || [];
                                
                                return `
                                <button 
                                    onclick='selectQuickViewVariant(${JSON.stringify(v.color)}, ${JSON.stringify(vImage)}, ${JSON.stringify(vGallery)}, ${JSON.stringify(v.sku || 'N/A')}, ${JSON.stringify(vSizes)})' 
                                    data-color="${v.color}"
                                    class="qv-color-btn w-16 h-16 rounded-lg border-2 ${v.color === mainVariant.color ? 'border-black' : 'border-gray-200'} hover:border-gray-400 transition-colors overflow-hidden relative group">
                                    <img src="${vImage}" class="w-full h-full object-cover" alt="${v.color}" onerror="this.src='https://placehold.co/100'">
                                    <div class="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors"></div>
                                    ${v.color === mainVariant.color ? '<div class="absolute inset-0 flex items-center justify-center"><i class="fas fa-check text-white text-xl drop-shadow-lg"></i></div>' : ''}
                                </button>
                            `}).join('')}
                        </div>
                    </div>
                ` : ''}
                
                <!-- Sizes -->
                <div class="mb-6">
                    <div class="text-sm font-semibold text-gray-700 mb-3">Kích thước: <span id="qv-selected-size">${allSizes[0]?.size || 'S'}</span></div>
                    <div class="flex gap-2 flex-wrap" id="qv-sizes-container">
                        ${allSizes.map((size: any, idx: number) => `
                            <button 
                                onclick="selectQuickViewSize('${size.size}', ${size.stock})" 
                                data-size="${size.size}"
                                class="qv-size-btn px-5 py-2.5 border-2 ${idx === 0 ? 'border-black bg-black text-white' : 'border-gray-200'} rounded-lg hover:border-gray-400 transition-colors text-sm font-semibold ${size.stock === 0 ? 'opacity-50 cursor-not-allowed' : ''}"
                                ${size.stock === 0 ? 'disabled' : ''}>
                                ${size.size}
                                ${size.stock === 0 ? '<div class="text-xs text-red-500">Hết hàng</div>' : ''}
                            </button>
                        `).join('')}
                    </div>
                </div>
                
                <!-- Quantity -->
                <div class="mb-6">
                    <div class="text-sm font-semibold text-gray-700 mb-3">Số lượng</div>
                    <div class="flex items-center gap-3">
                        <button onclick="changeQuickViewQty(-1)" class="w-10 h-10 border-2 border-gray-200 rounded-lg hover:bg-gray-100 transition-colors flex items-center justify-center">
                            <i class="fas fa-minus text-sm"></i>
                        </button>
                        <input type="number" id="qv-quantity" value="1" min="1" max="${allSizes[0]?.stock || 999}" class="w-20 h-10 text-center border-2 border-gray-200 rounded-lg font-semibold">
                        <button onclick="changeQuickViewQty(1)" class="w-10 h-10 border-2 border-gray-200 rounded-lg hover:bg-gray-100 transition-colors flex items-center justify-center">
                            <i class="fas fa-plus text-sm"></i>
                        </button>
                        <span class="text-sm text-gray-500 ml-2">Còn <span id="qv-stock">${allSizes[0]?.stock || 0}</span> sản phẩm</span>
                    </div>
                </div>
                
                <!-- Actions -->
                <div class="flex gap-3 mt-auto">
                    <button onclick="addQuickViewToCart('${product._id || product.id}')" class="flex-1 h-12 bg-black text-white font-semibold rounded-lg hover:bg-gray-800 transition-colors shadow-sm">
                        Thêm vào giỏ
                    </button>
                    <a href="?view=detail&id=${product._id || product.id}" class="h-12 px-6 border-2 border-black text-black font-semibold rounded-lg hover:bg-gray-100 transition-colors flex items-center justify-center whitespace-nowrap">
                        Xem chi tiết
                    </a>
                </div>
            </div>
        </div>
    `;
}

function initQuickViewEvents(product: any) {
    let currentImageIndex = 0;
    let currentImages: string[] = [];
    let currentSizes: any[] = [];
    
    const variants = product.variantRaw || product.variants || [];
    const mainVariant = variants.find((v: any) => v.isMain) || variants[0] || {};
    
    if (mainVariant.gallery && Array.isArray(mainVariant.gallery) && mainVariant.gallery.length > 0) {
        currentImages = mainVariant.gallery
            .map((img: any) => typeof img === 'string' ? img : img?.url)
            .filter((url: string) => url && url.trim() !== '');
    }
    if (currentImages.length === 0 && mainVariant.images && Array.isArray(mainVariant.images)) {
        currentImages = mainVariant.images.filter((url: string) => url && url.trim() !== '');
    }
    const mainImage = typeof mainVariant.image === 'string' ? mainVariant.image : mainVariant.image?.url;
    if (currentImages.length === 0 && mainImage) {
        currentImages = [mainImage];
    }
    
    currentSizes = mainVariant?.sizes || [];
    (window as any).qvCurrentImages = currentImages;
    (window as any).qvCurrentIndex = 0;
    
    console.log('Initialized quick view with images:', currentImages);
    
    (window as any).selectQuickViewImage = (index: number) => {
        const images = (window as any).qvCurrentImages || [];
        if (!images || images.length === 0 || index < 0 || index >= images.length) {
            console.error('Invalid image index or no images available');
            return;
        }
        
        (window as any).qvCurrentIndex = index;
        const mainImg = document.getElementById('qv-main-image') as HTMLImageElement;
        if (mainImg && images[index]) {
            mainImg.src = images[index];
            console.log('Changed to image:', images[index]);
        }
        
        document.querySelectorAll('.qv-thumb').forEach((thumb, idx) => {
            if (idx === index) {
                thumb.classList.remove('border-transparent');
                thumb.classList.add('border-black');
            } else {
                thumb.classList.remove('border-black');
                thumb.classList.add('border-transparent');
            }
        });
    };
    
    (window as any).prevQuickViewImage = () => {
        const images = (window as any).qvCurrentImages || [];
        if (!images || images.length === 0) return;
        
        let index = (window as any).qvCurrentIndex || 0;
        index = (index - 1 + images.length) % images.length;
        (window as any).selectQuickViewImage(index);
    };
    
    (window as any).nextQuickViewImage = () => {
        const images = (window as any).qvCurrentImages || [];
        if (!images || images.length === 0) return;
        
        let index = (window as any).qvCurrentIndex || 0;
        index = (index + 1) % images.length;
        (window as any).selectQuickViewImage(index);
    };
    
    (window as any).selectQuickViewVariant = (color: string, image: string, images: any[], sku: string, sizes: any[]) => {
        console.log('Selecting variant:', { color, image, images, sku, sizes });
        
        const validImages = (images || []).filter((url: string) => url && url.trim() !== '');
        if (validImages.length === 0 && image) {
            validImages.push(image);
        }

        (window as any).qvCurrentImages = validImages;
        (window as any).qvCurrentIndex = 0;
        
        console.log('Updated images:', validImages);
        document.getElementById('qv-selected-color')!.textContent = color;
        document.getElementById('qv-sku')!.textContent = sku;
        
        const mainImg = document.getElementById('qv-main-image') as HTMLImageElement;
        if (mainImg && validImages[0]) {
            mainImg.src = validImages[0];
        }
        document.querySelectorAll('.qv-color-btn').forEach(btn => {
            const btnColor = btn.getAttribute('data-color');
            if (btnColor === color) {
                btn.classList.remove('border-gray-200');
                btn.classList.add('border-black');
                if (!btn.querySelector('.fa-check')) {
                    btn.innerHTML += '<div class="absolute inset-0 flex items-center justify-center"><i class="fas fa-check text-white text-xl drop-shadow-lg"></i></div>';
                }
            } else {
                btn.classList.remove('border-black');
                btn.classList.add('border-gray-200');
                // Remove checkmark
                const checkmark = btn.querySelector('.absolute');
                if (checkmark) checkmark.remove();
            }
        });
        
        const thumbContainer = document.getElementById('qv-thumbnails');
        if (thumbContainer && validImages.length > 1) {
            thumbContainer.innerHTML = validImages.map((img: string, idx: number) => `
                <button onclick="selectQuickViewImage(${idx})" data-index="${idx}" class="qv-thumb aspect-square bg-gray-100 rounded overflow-hidden border-2 ${idx === 0 ? 'border-black' : 'border-transparent'} hover:border-gray-400 transition-colors">
                    <img src="${img}" class="w-full h-full object-cover" alt="Thumbnail ${idx + 1}" onerror="this.src='https://placehold.co/100'">
                </button>
            `).join('');
        }
        
        const sizesContainer = document.getElementById('qv-sizes-container');
        if (sizesContainer && sizes.length > 0) {
            sizesContainer.innerHTML = sizes.map((size: any, idx: number) => `
                <button 
                    onclick="selectQuickViewSize('${size.size}', ${size.stock})" 
                    data-size="${size.size}"
                    class="qv-size-btn px-5 py-2.5 border-2 ${idx === 0 ? 'border-black bg-black text-white' : 'border-gray-200'} rounded-lg hover:border-gray-400 transition-colors text-sm font-semibold ${size.stock === 0 ? 'opacity-50 cursor-not-allowed' : ''}"
                    ${size.stock === 0 ? 'disabled' : ''}>
                    ${size.size}
                    ${size.stock === 0 ? '<div class="text-xs text-red-500">Hết hàng</div>' : ''}
                </button>
            `).join('');
            if (sizes[0]) {
                document.getElementById('qv-selected-size')!.textContent = sizes[0].size;
                document.getElementById('qv-stock')!.textContent = sizes[0].stock.toString();
                (document.getElementById('qv-quantity') as HTMLInputElement).max = sizes[0].stock.toString();
            }
        }
    };
    
    (window as any).selectQuickViewSize = (size: string, stock: number) => {
        document.getElementById('qv-selected-size')!.textContent = size;
        document.getElementById('qv-stock')!.textContent = stock.toString();
        
        const qtyInput = document.getElementById('qv-quantity') as HTMLInputElement;
        qtyInput.max = stock.toString();
        if (parseInt(qtyInput.value) > stock) {
            qtyInput.value = stock.toString();
        }
        document.querySelectorAll('.qv-size-btn').forEach(btn => {
            const btnSize = btn.getAttribute('data-size');
            if (btnSize === size) {
                btn.classList.remove('border-gray-200');
                btn.classList.add('border-black', 'bg-black', 'text-white');
            } else {
                btn.classList.remove('border-black', 'bg-black', 'text-white');
                btn.classList.add('border-gray-200');
            }
        });
    };
    
    (window as any).changeQuickViewQty = (delta: number) => {
        const input = document.getElementById('qv-quantity') as HTMLInputElement;
        const max = parseInt(input.max) || 999;
        const newValue = Math.max(1, Math.min(max, parseInt(input.value) + delta));
        input.value = newValue.toString();
    };
    
    (window as any).addQuickViewToCart = (productId: string) => {
        console.log('Adding to cart, productId:', productId);
        
        if (!productId || productId === 'undefined') {
            console.error('Invalid product ID');
            (window as any).Swal.fire({
                icon: 'error',
                title: 'Lỗi',
                text: 'Không thể thêm sản phẩm vào giỏ hàng'
            });
            return;
        }
        
        const color = document.getElementById('qv-selected-color')?.textContent || '';
        const size = document.getElementById('qv-selected-size')?.textContent || '';
        const quantity = parseInt((document.getElementById('qv-quantity') as HTMLInputElement).value);
        
        console.log('Cart item:', { productId, color, size, quantity });
        console.log('Product data:', product);
        let finalColor = color;
        if (!finalColor && product.variants && product.variants.length > 0) {
            finalColor = product.variants[0].color;
            console.log('Auto-selected color:', finalColor);
        }
        const selectedVariant = product.variantRaw?.find((v: any) => v.color === finalColor) || product.variants?.find((v: any) => v.color === finalColor);
        console.log('Selected variant:', selectedVariant);
        
        let productImage = '';
        if (selectedVariant?.gallery && selectedVariant.gallery.length > 0) {
 
            productImage = selectedVariant.gallery[0].url || selectedVariant.gallery[0];
        } else if (selectedVariant?.image) {
            if (typeof selectedVariant.image === 'object' && selectedVariant.image.url) {
                productImage = selectedVariant.image.url;
            } else {
                productImage = selectedVariant.image;
            }
        } else if (product.image) {
            if (typeof product.image === 'object' && product.image.url) {
                productImage = product.image.url;
            } else {
                productImage = product.image;
            }
        }
        
        console.log('Product image URL:', productImage);
        
        const productPrice = selectedVariant?.price || product.price || 0;
        const formattedPrice = typeof productPrice === 'number' ? `${productPrice.toLocaleString('vi-VN')}đ` : productPrice;
        

        const cartItem = {
            productId,
            id: productId, 
            name: product.name,
            price: formattedPrice,
            image: productImage,
            color: finalColor,
            size,
            quantity
        };
        
        console.log('Final cart item:', cartItem);
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
  
        const existingIndex = cart.findIndex((item: any) => 
            (item.productId || item.id) === productId && item.color === finalColor && item.size === size
        );
        
        if (existingIndex >= 0) {
            cart[existingIndex].quantity += quantity;
        } else {
            cart.push(cartItem);
        }
        
        localStorage.setItem('cart', JSON.stringify(cart));
        
        (window as any).Swal.fire({
            toast: true,
            position: 'top-end',
            icon: 'success',
            title: 'Đã thêm vào giỏ hàng',
            showConfirmButton: false,
            timer: 1500
        });
        
        const cartCount = cart.reduce((sum: number, item: any) => sum + item.quantity, 0);
        const badge = document.querySelector('.cart-count');
        if (badge) badge.textContent = cartCount.toString();
        
        (window as any).closeQuickView();
    };
}
