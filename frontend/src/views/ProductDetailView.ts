import { Product, Review, ReviewStats } from "../models/Product.js";
import { ReviewModel } from "../models/ReviewModel.js";
import { SharedComponents } from "./SharedComponents.js";

export class ProductDetailView {
    private sharedComponents: SharedComponents;

    constructor() {
        this.sharedComponents = new SharedComponents();
    }

    render(product: Product, relatedProducts: Product[] = [], categories: any[] = [], vouchers: any[] = [], reviews: Review[] = [], reviewStats?: ReviewStats): string {
        const relatedHtml = relatedProducts.length > 0 ? this.renderRelatedProducts(relatedProducts) : '';
        const reviewsHtml = this.renderReviews(reviews, reviewStats);

        const badgesHtml = (product.badges || []).map(badge => {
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
            return `<span class="${bg} ${text} text-[12px] px-2 py-1 rounded-sm font-bold uppercase shadow-sm">${badge}</span>`;
        }).join(' ');

        // Voucher HTML
        let vouchersHtml = '';
        if (vouchers.length > 0) {
            vouchersHtml = `
                    <div class="mb-5">
                        <p class="text-[13px] font-bold mb-2">Mã giảm giá dành cho bạn:</p>
                        <div class="swiper voucherSwiperProduct overflow-hidden relative">
                            <div class="swiper-wrapper">
                                ${vouchers.map(v => `
                                    <div class="swiper-slide !w-auto">
                                        <div class="bg-black text-white text-[10px] font-bold h-7 flex items-center justify-center px-4 rounded-[2px] cursor-pointer hover:bg-gray-800 relative group transition-colors select-none" onclick="navigator.clipboard.writeText('${v.code}'); Swal.fire({toast:true, position:'top-end', icon:'success', title:'Đã sao chép mã: ${v.code}', showConfirmButton:false, timer:2000})">
                                            <span class="mr-1">${v.code}</span>
                                            <i class="fas fa-copy text-[9px] opacity-0 group-hover:opacity-100 transition-opacity"></i>
                                            <div class="absolute -left-1 w-2 h-2 rounded-full bg-white top-1/2 -translate-y-1/2"></div>
                                            <div class="absolute -right-1 w-2 h-2 rounded-full bg-white top-1/2 -translate-y-1/2"></div>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>`;
        }

        return `
        <div class="w-full h-auto fixed top-0 left-0 z-[1000] bg-white shadow-sm font-sans">
            ${this.sharedComponents.renderHeader(categories)}
        </div>

        <section class="w-full max-w-[1200px] mx-auto shadow-sm pt-4 md:pt-[195px] text-[#333]">
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 justify-end items-start pt-[50px]">
                
                <!-- Product Images -->
                <div class="lg:col-span-6 bg-white px-3 py-5 sticky top-4 z-10">
                    <div class="relative w-full aspect-square bg-gray-100 mb-3 group overflow-hidden border border-gray-100">
                        <img id="mainImage" src="${product.image}" alt="${product.name}" class="w-full h-full object-cover object-top">
                        <div class="absolute top-3 left-3 flex flex-col gap-2 z-20">
                            ${badgesHtml}
                        </div>
                        <button class="absolute top-1/2 right-4 translate-y-[-50%] w-9 h-9 bg-white rounded-full shadow flex items-center justify-center hover:bg-gray-100 cursor-pointer z-10">
                            <i class="fas fa-chevron-right text-gray-600 text-sm"></i>
                        </button>
                    </div>

                    <!-- Thumbnail Carousel (Drag to Scroll) -->
                    <div class="relative px-0 mt-4 overflow-hidden"> 
                        <div id="thumbSlider" class="flex gap-2 user-select-none cursor-grab active:cursor-grabbing overflow-x-auto no-scrollbar" style="scroll-behavior: auto;">
                            <!-- Main Product Image -->
                            <div class="w-20 h-24 flex-shrink-0 border border-black cursor-pointer" onclick="changeImage('${product.image}')">
                                <img src="${product.image}" class="w-full h-full object-cover pointer-events-none">
                            </div>
                            
                            <!-- Variants -->
                            ${product.variants?.map(v =>
            (v.images || [v.image]).map(img => `
                                    <div class="w-20 h-24 flex-shrink-0 border border-transparent hover:border-gray-300 cursor-pointer" onclick="changeImage('${img}')">
                                        <img src="${img}" class="w-full h-full object-cover pointer-events-none">
                                    </div>
                                `).join('')
        ).join('')}

                            <!-- Size Guide -->
                            <div class="w-20 h-24 flex-shrink-0 border border-transparent hover:border-gray-300 cursor-pointer" onclick="changeImage('https://res.cloudinary.com/dhpjqsng9/image/upload/v1768914371/attn-regular_1e6695b23be54565a64e56c969ca5d49_ih91ic.png')">
                                 <img src="https://res.cloudinary.com/dhpjqsng9/image/upload/v1768914371/attn-regular_1e6695b23be54565a64e56c969ca5d49_ih91ic.png" class="w-full h-full object-cover pointer-events-none">
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Product Info -->
                <div class="lg:col-span-6 flex flex-col bg-white px-5 py-5">
                    <h1 class="text-xl font-medium uppercase leading-tight mb-2">${product.name}</h1>
                    
                    <div class="mb-2">
                        <span class="bg-[#22c55e] text-white text-[10px] font-bold px-1.5 py-0.5 rounded">Còn Hàng</span>
                    </div>

                    <div class="flex items-center gap-2 mb-3 text-sm">
                        <div class="flex text-yellow-400 text-xs gap-0.5">
                            ${this.renderStars(product.rating || 5)}
                        </div>
                        <span class="text-gray-500 text-xs">${product.reviews?.length || 0} đánh giá</span>
                    </div>

                    <div class="text-[13px] text-gray-600 mb-3">
                        Loại: <span class="font-bold text-black">${(typeof product.category === 'object' && product.category !== null) ? (product.category as any).name : (product.category || 'Thời trang nam')}</span> <span class="mx-2">|</span> MSP: <span class="font-bold text-black">SP-${product.id}</span>
                    </div>

                    <div class="text-[26px] font-bold text-[#222] mb-4">
                        ${product.price}
                        ${product.originalPrice ? `<span class="text-[16px] text-gray-400 line-through ml-2">${product.originalPrice}</span>` : ''}
                    </div>

                    <div class="border border-dashed border-gray-400 p-4 mb-5 rounded-sm relative">
                        <div class="absolute -top-3 left-3 bg-white px-1 font-bold text-[13px] flex items-center gap-1">
                            <span class="text-orange-500 text-lg">🎁</span> KHUYẾN MÃI - ONLY ONLINE
                        </div>
                        <ul class="text-[13px] space-y-2 mt-2 text-[#333]">
                            <li class="flex items-start gap-2">
                                <span class="text-orange-500 text-xs mt-0.5">🔥</span>
                                <span>Tết mới - sắm đồ mới tới 160STORE</span>
                            </li>
                            <li class="flex items-start gap-2">
                                <span class="text-orange-500 text-xs mt-0.5">🔥</span>
                                <span>Ưu đãi Toàn Bộ Hàng Mới</span>
                            </li>
                            <li class="flex items-start gap-2">
                                <span class="text-orange-500 text-xs mt-0.5">🔥</span>
                                <span>Mua 5 Giảm 30% (Ưu đãi giảm trên SP nguyên giá thấp nhất)</span>
                            </li>
                             <li class="flex items-start gap-2">
                                <span class="text-orange-500 text-xs mt-0.5">🔥</span>
                                <span>Mua 6 Giảm 50% (Ưu đãi giảm trên SP nguyên giá thấp nhất)</span>
                            </li>
                            <li class="flex items-start gap-2">
                                <i class="fas fa-truck text-orange-600 text-xs mt-1"></i>
                                <span><span class="font-bold">FREESHIP</span> đơn từ 399K</span>
                            </li>
                        </ul>
                    </div>

                    ${vouchersHtml}

                    <div class="mb-5">
            <p class="text-[13px] font-medium mb-2" > Màu sắc: <span class="font-bold text-black" id = "selectedColorName" > ${product.variants?.[0]?.color || 'Mặc định'} </span></p >
                <div class="flex gap-2" >
                    ${product.variants?.map((v, index) => `
                                <div class="w-10 h-10 rounded-full border border-gray-200 p-0.5 cursor-pointer hover:border-black transition color-swatch ${index === 0 ? 'border-black ring-1 ring-black ring-offset-1' : ''}" 
                                     onclick="selectColor('${v.image}', '${v.color}', this)">
                                    <img src="${v.image}" class="w-full h-full rounded-full object-cover">
                                </div>
                            `).join('')
            }
        </div>
            </div>

            <div class="mb-6">
                <div class="flex justify-between items-center mb-2">
                    <p class="text-[13px] font-medium">Kích thước: <span class="font-bold ml-1" id="selectedSizeName">Chọn size</span></p>
                    <a href="#" id="btnOpenSizeGuide" class="text-[12px] underline text-gray-500 hover:text-black flex items-center gap-1">
                        <i class="fas fa-ruler-horizontal"></i> Hướng dẫn chọn size
                    </a>
                </div>
                <div class="flex gap-2" id="sizeButtonsContainer">
                    ${this.renderSizeButtons(product)}
                </div>
            </div>

            <div class="flex items-center gap-4 mb-8">
                <div class="flex border border-gray-300 w-24 h-11 items-center">
                    <button id="decreaseQty" class="w-8 h-full text-gray-500 hover:bg-gray-100 font-medium">-</button>
                    <input type="number" id="qtyInput" value="1" class="w-full h-full text-center border-none outline-none font-bold text-gray-800 text-sm">
                    <button id="increaseQty" class="w-8 h-full text-gray-500 hover:bg-gray-100 font-medium">+</button>
                </div>

                <div class="flex flex-1 gap-3">
                    <button id="addToCartBtn" class="flex-1 bg-black text-white h-11 text-[13px] font-bold uppercase hover:opacity-90">Thêm vào giỏ</button>
                    <button class="flex-1 bg-white text-black border border-black h-11 text-[13px] font-bold uppercase hover:bg-gray-50">Mua ngay</button>
                </div>
            </div>
        </div>
    </div>
</section>

<!-- Description Section -->
<div class="w-full max-w-[1200px] mx-auto bg-white p-8 shadow-sm mt-6 mb-10">
    <div class="border-b border-gray-200 mb-8">
        <ul class="flex flex-wrap text-sm font-medium text-center text-gray-500">
            <li class="mr-2">
                <a href="#" class="inline-block p-4 px-8 text-black border border-gray-300 border-b-white rounded-t-sm bg-white -mb-px font-bold uppercase text-base">Mô tả</a>
            </li>
        </ul>
    </div>
    <div class="text-gray-800 text-base leading-relaxed mb-12">
        <h1 class="text-2xl md:text-3xl font-bold mb-6 uppercase text-black">${product.name}</h1>
        <div class="mb-4">
            ${product.description || `
            <p>Sản phẩm <strong>${product.name}</strong> mang đến phong cách thời trang hiện đại, trẻ trung.</p>
            <p>Chất liệu cao cấp, thoáng mát, thấm hút mồ hôi tốt, giúp bạn luôn thoải mái trong mọi hoạt động.</p>
            <p>Thiết kế đơn giản nhưng tinh tế, dễ dàng phối đồ với quần jeans, kaki hay quần short.</p>
            `}
        </div>
    </div>

    <div class="border-t-2 border-dashed border-gray-200 pt-10 mt-10 text-center">
        <h2 class="text-2xl font-bold uppercase mb-8 text-[#f39c12]">Bảng Kích Thước</h2>
        <div class="relative w-full flex justify-center">
            <img src="https://res.cloudinary.com/dhpjqsng9/image/upload/v1768914371/attn-regular_1e6695b23be54565a64e56c969ca5d49_ih91ic.png" alt="Bảng size áo thun" class="max-w-full h-auto object-contain">
        </div>
    </div>
</div>
        
        ${reviewsHtml}
        ${relatedHtml}

        ${this.sharedComponents.renderFooter()}

        <!-- Size Guide Modal -->
        <div id="sizeGuideModal" class="fixed inset-0 z-[2000] hidden">
            <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" id="closeSizeGuideOverlay"></div>
            <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white p-4 rounded-lg shadow-2xl max-w-[90vw] md:max-w-[600px] w-full max-h-[90vh] overflow-y-auto">
                <button id="closeSizeGuideBtn" class="absolute top-2 right-2 text-gray-500 hover:text-black w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors">
                    <i class="fas fa-times text-xl"></i>
                </button>
                <div class="mt-4">
                    <h3 class="text-xl font-bold uppercase text-center mb-4 text-[#f39c12]">Hướng dẫn chọn size</h3>
                    <img src="https://res.cloudinary.com/dhpjqsng9/image/upload/v1768914371/attn-regular_1e6695b23be54565a64e56c969ca5d49_ih91ic.png" class="w-full h-auto object-contain">
                </div>
            </div>
        </div>
`;
    }

    bindEvents(product: Product, reviewModel: ReviewModel): void {
        this.sharedComponents.bindEvents();

        // Helper for Color Selection
        (window as any).changeImage = (imgSrc: string) => {
            const mainImage = document.getElementById('mainImage') as HTMLImageElement;
            if (mainImage) mainImage.src = imgSrc;
        };

        (window as any).selectColor = (imgSrc: string, colorName: string, element: HTMLElement) => {
            // Update image
            (window as any).changeImage(imgSrc);

            // Update text
            const textEl = document.getElementById('selectedColorName');
            if (textEl) textEl.textContent = colorName;

            // Update active styling
            document.querySelectorAll('.color-swatch').forEach(el => {
                el.classList.remove('border-black', 'ring-1', 'ring-black', 'ring-offset-1');
                el.classList.add('border-gray-200');
            });
            element.classList.remove('border-gray-200');
            element.classList.add('border-black', 'ring-1', 'ring-black', 'ring-offset-1');

            // Update size buttons based on selected color's stock
            const selectedVariant = product.variants?.find(v => v.color === colorName);
            if (selectedVariant) {
                this.updateSizeButtons(selectedVariant);
            }
        };

        // Quantity Logic
        const decreaseBtn = document.getElementById('decreaseQty');
        const increaseBtn = document.getElementById('increaseQty');
        const qtyInput = document.getElementById('qtyInput') as HTMLInputElement;

        if (decreaseBtn && increaseBtn && qtyInput) {
            decreaseBtn.addEventListener('click', () => {
                let current = parseInt(qtyInput.value) || 1;
                if (current > 1) qtyInput.value = (current - 1).toString();
            });
            increaseBtn.addEventListener('click', () => {
                let current = parseInt(qtyInput.value) || 1;
                qtyInput.value = (current + 1).toString();
            });
        }

        // Size Selection Logic
        this.bindSizeButtonEvents();

        // Add to cart logic
        const addToCartBtn = document.getElementById('addToCartBtn');
        if (addToCartBtn) {
            addToCartBtn.addEventListener('click', () => {
                // 1. Get Selected Details
                const selectedSizeEl = document.querySelector('.size-btn.active-size');
                const selectedColorEl = document.getElementById('selectedColorName');
                const qtyVal = parseInt((document.getElementById('qtyInput') as HTMLInputElement)?.value) || 1;

                // 2. Validate
                if (!selectedSizeEl) {
                    (window as any).Swal.fire({
                        icon: 'warning',
                        title: 'Vui lòng chọn kích thước',
                        text: 'Bạn cần chọn size trước khi thêm vào giỏ hàng!',
                        confirmButtonColor: '#000'
                    });
                    return;
                }

                const size = selectedSizeEl.getAttribute('data-size');

                // Handle color - check if product has colors
                let color = 'Mặc định';
                if (product.variants && product.variants.length > 0) {
                    const selectedColorEl = document.getElementById('selectedColorName');
                    color = selectedColorEl?.textContent?.trim() || product.variants[0].color;
                }

                const productName = document.querySelector('h1')?.textContent;
                const price = document.querySelector('.text-\\[26px\\]')?.textContent?.trim().split(' ')[0]; // Basic parse
                const imageSrc = (document.getElementById('mainImage') as HTMLImageElement)?.src;

                // 3. Save to LocalStorage - merge if same product with same size/color
                const cart = JSON.parse(localStorage.getItem('cart') || '[]');

                // Check if item already exists in cart
                const existingItemIndex = cart.findIndex((item: any) =>
                    item.id === product.id &&
                    item.color === color &&
                    item.size === size
                );

                if (existingItemIndex > -1) {
                    // Item exists, increase quantity
                    cart[existingItemIndex].quantity += qtyVal;
                } else {
                    // New item, add to cart
                    const cartItem = {
                        id: product.id,
                        name: productName,
                        price: price,
                        image: imageSrc,
                        color: color,
                        size: size,
                        quantity: qtyVal
                    };
                    cart.push(cartItem);
                }

                localStorage.setItem('cart', JSON.stringify(cart));

                // 4. Update Header Badge Immediately - count total quantity
                const totalQuantity = cart.reduce((sum: number, item: any) => sum + item.quantity, 0);
                const countEl = document.getElementById('cart-count');
                if (countEl) countEl.innerText = totalQuantity.toString();

                // 5. Toast Notification (Top Right)
                (window as any).Swal.fire({
                    toast: true,
                    position: 'top-end',
                    icon: 'success',
                    title: 'Đã thêm vào giỏ hàng',
                    showConfirmButton: false,
                    timer: 3000,
                    timerProgressBar: true,
                    didOpen: (toast: any) => {
                        toast.onmouseenter = (window as any).Swal.stopTimer;
                        toast.onmouseleave = (window as any).Swal.resumeTimer;
                    }
                });
            });
        }

        // Size Guide Modal Logic
        const sizeGuideModal = document.getElementById('sizeGuideModal');
        const openBtn = document.getElementById('btnOpenSizeGuide');
        const closeBtn = document.getElementById('closeSizeGuideBtn');
        const closeOverlay = document.getElementById('closeSizeGuideOverlay');

        const toggleModal = (show: boolean) => {
            if (sizeGuideModal) {
                if (show) {
                    sizeGuideModal.classList.remove('hidden');
                    document.body.style.overflow = 'hidden'; // Prevent background scrolling
                } else {
                    sizeGuideModal.classList.add('hidden');
                    document.body.style.overflow = '';
                }
            }
        };

        if (openBtn) openBtn.addEventListener('click', (e) => {
            e.preventDefault();
            toggleModal(true);
        });
        if (closeBtn) closeBtn.addEventListener('click', () => toggleModal(false));
        if (closeOverlay) closeOverlay.addEventListener('click', () => toggleModal(false));

        // Thumbnail Drag-to-Scroll Logic
        const slider = document.getElementById('thumbSlider');
        if (slider) {
            let isDown = false;
            let startX: number;
            let scrollLeft: number;

            slider.addEventListener('mousedown', (e) => {
                isDown = true;
                slider.classList.add('active');
                startX = e.pageX - slider.offsetLeft;
                scrollLeft = slider.scrollLeft;
            });

            const stopDrag = () => {
                isDown = false;
                slider.classList.remove('active');
            };

            slider.addEventListener('mouseleave', stopDrag);
            slider.addEventListener('mouseup', stopDrag);

            slider.addEventListener('mousemove', (e) => {
                if (!isDown) return;
                e.preventDefault();
                const x = e.pageX - slider.offsetLeft;
                const walk = (x - startX) * 2; // Scroll-fast factor
                slider.scrollLeft = scrollLeft - walk;
            });
        }

        // Initialize Review Form
        this.initializeReviewForm(product, reviewModel);

        // Initialize Voucher Swiper
        if (document.querySelector('.voucherSwiperProduct')) {
            new (window as any).Swiper(".voucherSwiperProduct", {
                slidesPerView: 'auto',
                spaceBetween: 10,
                freeMode: true, // Enable slide/drag functionality "trượt"
                grabCursor: true
            });
        }
    }

    private async initializeReviewForm(product: Product, reviewModel: ReviewModel): Promise<void> {
        const container = document.getElementById('reviewFormContainer');
        if (!container) return;

        // Check if user is logged in
        const token = localStorage.getItem('token');
        if (!token) {
            container.innerHTML = `
                <div class="text-center py-6 text-gray-600">
                    <i class="fas fa-sign-in-alt text-3xl mb-3 block text-gray-300"></i>
                    <p class="mb-3">Bạn cần đăng nhập để viết đánh giá</p>
                    <a href="?view=login" class="inline-block px-6 py-2 bg-black text-white rounded hover:bg-gray-800 transition">
                        Đăng nhập
                    </a>
                </div>
            `;
            return;
        }

        // Check if user can review this product
        // We need to check if they have a delivered order with this product
        // For simplicity, we'll show the form and let the backend validate

        const renderStarSelector = () => {
            let html = '<div class="flex gap-2 mb-4">';
            for (let i = 1; i <= 5; i++) {
                html += `
                    <button type="button" class="star-selector text-3xl text-gray-300 hover:text-yellow-400 transition" data-rating="${i}">
                        ★
                    </button>
                `;
            }
            html += '</div>';
            return html;
        };

        container.innerHTML = `
            <form id="reviewSubmitForm">
                <div class="mb-4">
                    <label class="block text-sm font-medium text-gray-700 mb-2">Đánh giá của bạn *</label>
                    ${renderStarSelector()}
                    <input type="hidden" id="reviewRating" name="rating" value="5" required>
                </div>
                <div class="mb-4">
                    <label for="reviewComment" class="block text-sm font-medium text-gray-700 mb-2">Nhận xét *</label>
                    <textarea 
                        id="reviewComment" 
                        name="comment" 
                        rows="4" 
                        maxlength="1000"
                        class="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black"
                        placeholder="Chia sẻ trải nghiệm của bạn về sản phẩm này..."
                        required
                    ></textarea>
                    <p class="text-xs text-gray-500 mt-1">
                        <span id="commentCharCount">0</span>/1000 ký tự
                    </p>
                </div>
                <div class="mb-4">
                    <label for="reviewOrder" class="block text-sm font-medium text-gray-700 mb-2">Mã đơn hàng (tùy chọn)</label>
                    <input 
                        type="text" 
                        id="reviewOrder" 
                        name="order"
                        class="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black"
                        placeholder="Nhập mã đơn hàng nếu có"
                    >
                    <p class="text-xs text-gray-500 mt-1">Hệ thống sẽ tự động tìm đơn hàng đã giao của bạn</p>
                </div>
                <button 
                    type="submit" 
                    class="w-full bg-black text-white py-3 rounded hover:bg-gray-800 transition font-bold"
                >
                    Gửi đánh giá
                </button>
            </form>
        `;

        // Bind star selector events
        const starButtons = container.querySelectorAll('.star-selector');
        const ratingInput = document.getElementById('reviewRating') as HTMLInputElement;
        let selectedRating = 5;

        // Set initial state (5 stars)
        starButtons.forEach((btn, index) => {
            (btn as HTMLElement).classList.remove('text-gray-300');
            (btn as HTMLElement).classList.add('text-yellow-400');
        });

        starButtons.forEach((btn, index) => {
            btn.addEventListener('click', () => {
                selectedRating = index + 1;
                ratingInput.value = selectedRating.toString();

                // Update visual state
                starButtons.forEach((s, i) => {
                    if (i < selectedRating) {
                        s.classList.remove('text-gray-300');
                        s.classList.add('text-yellow-400');
                    } else {
                        s.classList.remove('text-yellow-400');
                        s.classList.add('text-gray-300');
                    }
                });
            });
        });

        // Character counter
        const commentTextarea = document.getElementById('reviewComment') as HTMLTextAreaElement;
        const charCount = document.getElementById('commentCharCount');
        if (commentTextarea && charCount) {
            commentTextarea.addEventListener('input', () => {
                charCount.textContent = commentTextarea.value.length.toString();
            });
        }

        // Form submission
        const form = document.getElementById('reviewSubmitForm') as HTMLFormElement;
        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            const orderInput = document.getElementById('reviewOrder') as HTMLInputElement;
            const comment = commentTextarea.value.trim();
            const orderId = orderInput.value.trim() || undefined;

            if (!comment) {
                (window as any).Swal.fire({
                    icon: 'warning',
                    title: 'Thiếu thông tin',
                    text: 'Vui lòng nhập nhận xét của bạn'
                });
                return;
            }

            // Show loading
            const submitBtn = form.querySelector('button[type="submit"]') as HTMLButtonElement;
            const originalText = submitBtn.textContent;
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Đang gửi...';

            try {
                const result = await reviewModel.createReview(
                    String(product.id),
                    selectedRating,
                    comment,
                    orderId
                );

                if (result.success) {
                    console.log('Review created successfully:', result);

                    await (window as any).Swal.fire({
                        toast: true,
                        position: 'top-end',
                        icon: 'success',
                        title: 'Đã gửi đánh giá thành công!',
                        showConfirmButton: false,
                        timer: 2000
                    });

                    // Wait a bit then reload to show new review
                    setTimeout(() => {
                        window.location.reload();
                    }, 500);
                } else {
                    console.error('Review creation failed:', result);
                    (window as any).Swal.fire({
                        icon: 'error',
                        title: 'Lỗi',
                        text: result.message || 'Không thể gửi đánh giá. Vui lòng thử lại sau.'
                    });
                }
            } catch (error) {
                console.error('Error submitting review:', error);
                (window as any).Swal.fire({
                    icon: 'error',
                    title: 'Lỗi',
                    text: 'Có lỗi xảy ra. Vui lòng thử lại sau.'
                });
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = originalText || 'Gửi đánh giá';
            }
        });
    }

    private renderRelatedProducts(products: Product[]): string {
        const items = products.map(p => {
            const badgesHtml = p.badges.map(badge => {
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
                return `<span class="${bg} ${text} text-[10px] px-2 py-0.5 rounded-sm font-bold uppercase">${badge}</span>`;
            }).join(' ');

            return `
            <div class="w-[220px] md:w-[calc(20%-13px)] flex-shrink-0 flex flex-col bg-white p-2 rounded-sm group shadow-sm hover:shadow-md transition-all snap-start">
                <a href="?view=detail&id=${p.id}" class="relative aspect-square overflow-hidden mb-3 block">
                    <img src="${p.image}" class="w-full h-full object-cover group-hover:scale-110 transition duration-700">
                    <div class="absolute top-2 left-2 flex flex-col gap-1">
                         ${badgesHtml}
                    </div>
                </a>
                <div class="flex flex-col gap-2 flex-1">
                    <h3 class="text-[12px] font-medium min-h-[36px] uppercase leading-snug line-clamp-2">
                        <a href="?view=detail&id=${p.id}">${p.name}</a>
                    </h3>
                    <div class="flex gap-2">
                         <!-- Badges moved to image or kept here if text only, avoiding duplicates -->
                    </div>
                    <div class="flex justify-between items-center mt-auto pt-2">
                        <span class="font-bold text-[15px]">${p.price}</span>
                        <button class="hover:bg-gray-100 p-1.5 rounded-full transition-colors">
                            <i class="fas fa-shopping-cart text-gray-600"></i>
                        </button>
                    </div>
                </div>
            </div>
        `}).join('');

        return `
        <section class="max-w-[1200px] mx-auto mt-6 mb-12 px-4">
            <div class="text-center mb-8">
                <h2 class="text-2xl font-bold uppercase text-black mb-2">SẢN PHẨM LIÊN QUAN</h2>
                <div class="flex justify-center items-center text-gray-400 text-sm">
                    <span class="w-10 h-[1px] bg-gray-300"></span>
                    <span class="mx-2 italic font-serif">///</span>
                    <span class="w-10 h-[1px] bg-gray-300"></span>
                </div>
            </div>

            <div class="flex overflow-x-auto gap-4 pb-4 snap-x scroll-smooth no-scrollbar">
                ${items}
            </div>
        </section>
        `;
    }

    private renderReviews(reviews: Review[], reviewStats?: ReviewStats): string {
        // Use stats from API if provided, otherwise calculate from reviews
        const stats = reviewStats || {
            averageRating: 0,
            totalReviews: reviews.length,
            ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
        };

        const average = stats.averageRating.toFixed(1);
        const total = stats.totalReviews;

        // Helper to render bars
        const renderBar = (star: number) => {
            const count = stats.ratingDistribution[star as keyof typeof stats.ratingDistribution] || 0;
            const hasVotes = count > 0;
            const bgClass = hasVotes ? "bg-blue-500 border-blue-500 text-white" : "bg-white border-gray-300 text-transparent";

            let starsHtml = '';
            for (let i = 1; i <= 5; i++) {
                starsHtml += `<span class="${i <= star ? 'text-black' : 'text-gray-300'}">★</span>`;
            }

            return `
            <label class="flex items-center cursor-pointer group">
                <div class="relative w-5 h-5 mr-3 flex items-center justify-center border font-bold text-xs rounded ${bgClass}">
                    ${hasVotes ? '✓' : ''}
                </div>
                <span class="text-sm text-gray-700 font-bold mr-2">${star}</span>
                <div class="flex text-xs gap-1">
                    ${starsHtml}
                </div>
                <span class="ml-auto text-xs text-gray-500">(${count})</span>
            </label>`;
        };

        const reviewItems = reviews.map(r => {
            // Handle user being either string or object
            const userName = typeof r.user === 'string' ? r.user : r.user.name;
            const userInitial = userName.charAt(0).toUpperCase();
            const userAvatar = typeof r.user === 'object' && r.user.avatar ? r.user.avatar : '';

            // Format date
            const date = new Date(r.createdAt).toLocaleDateString('vi-VN');

            return `
            <div class="border-b border-gray-100 py-4 last:border-0">
                <div class="flex items-center justify-between mb-2">
                    <div class="flex items-center gap-2">
                        ${userAvatar ?
                    `<img src="${userAvatar}" class="w-8 h-8 rounded-full object-cover" alt="${userName}">` :
                    `<div class="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-600 text-[10px]">
                                ${userInitial}
                            </div>`
                }
                        <span class="font-bold text-sm bg-clip-text text-transparent bg-gradient-to-r from-gray-800 to-gray-600">${userName}</span>
                    </div>
                    <span class="text-xs text-gray-400">${date}</span>
                </div>
                <div class="flex text-yellow-400 text-[10px] mb-2">
                    ${this.renderStars(r.rating)}
                </div>
                <p class="text-[13px] text-gray-600 leading-relaxed bg-gray-50 p-3 rounded-md italic">"${r.comment}"</p>
            </div>
        `}).join('');

        return `
        <div class="w-full max-w-[1200px] mx-auto bg-gray-100 p-8 shadow-sm border-t border-gray-200 mt-10 mb-10">
            <div class="grid grid-cols-1 md:grid-cols-12 gap-10">
                
                <!-- Left Column: Rating Distribution -->
                <div class="md:col-span-3">
                    <h3 class="text-xl font-bold uppercase mb-6 text-black">ĐÁNH GIÁ SẢN PHẨM</h3>
                    <div class="flex flex-col space-y-4">
                        ${renderBar(5)}
                        ${renderBar(4)}
                        ${renderBar(3)}
                        ${renderBar(2)}
                        ${renderBar(1)}
                    </div>
                </div>

                <!-- Right Column: Summary & List -->
                <div class="md:col-span-9 border-l border-gray-100 pl-0 md:pl-10">
                    
                    <!-- Summary Header -->
                    <div class="flex items-end mb-4 border-b border-gray-200 pb-6">
                        <div class="mr-4">
                            <span class="text-6xl font-bold text-black leading-none">${average}</span>
                        </div>
                        <div class="flex flex-col justify-end pb-2">
                            <div class="flex text-[#f39c12] text-xl mb-1 space-x-1">
                                ${this.renderStars(Number(average))}
                            </div>
                            <div class="text-sm text-black font-bold">
                                Tất cả đánh giá (${total})
                            </div>
                        </div>
                    </div>

                    <!-- Review Submission Form -->
                    <div class="bg-white p-6 shadow-sm rounded-lg border border-gray-100 mb-6">
                        <h4 class="text-lg font-bold mb-4">Viết đánh giá của bạn</h4>
                        <div id="reviewFormContainer">
                            <!-- This will be populated by JavaScript after checking auth -->
                            <div class="flex items-center justify-center py-8 text-gray-500">
                                <i class="fas fa-spinner fa-spin mr-2"></i>
                                Đang tải...
                            </div>
                        </div>
                    </div>

                    <!-- Review Items -->
                     <div class="bg-white p-6 shadow-sm rounded-lg border border-gray-100">
                        ${reviewItems.length > 0 ? reviewItems : '<p class="text-sm text-gray-500 italic">Sản phẩm chưa có đánh giá.</p>'}
                    </div>

                </div>
            </div>
        </div>
        `;
    }

    private renderStars(rating: number): string {
        let stars = '';
        for (let i = 1; i <= 5; i++) {
            if (i <= rating) {
                stars += '<i class="fas fa-star drop-shadow-[0_1px_1px_rgba(0,0,0,0.1)]"></i>';
            } else if (i - 0.5 <= rating) {
                stars += '<i class="fas fa-star-half-alt"></i>';
            } else {
                stars += '<i class="far fa-star text-gray-300"></i>';
            }
        }
        return stars;
    }

  
    private renderSizeButtons(product: Product): string {
        // Lấy variant đầu tiên (mặc định) hoặc variant được chọn
        const defaultVariant = product.variants?.[0];
        if (!defaultVariant || !defaultVariant.sizes) {
            return '<p class="text-sm text-gray-500">Không có size</p>';
        }

        // Collect all unique sizes from all variants
        const allSizes = new Set<string>();
        product.variants?.forEach(variant => {
            variant.sizes?.forEach(size => {
                allSizes.add(size.size);
            });
        });

        // Sort sizes in standard order
        const sizeOrder = ['S', 'M', 'L', 'XL', '2XL', '3XL'];
        const sortedSizes = Array.from(allSizes).sort((a, b) => {
            const indexA = sizeOrder.indexOf(a);
            const indexB = sizeOrder.indexOf(b);
            if (indexA === -1) return 1;
            if (indexB === -1) return -1;
            return indexA - indexB;
        });

        return sortedSizes.map((sizeName, index) => {
            // Check stock for this size in default variant
            const sizeData = defaultVariant.sizes?.find(s => s.size === sizeName);
            const stock = sizeData?.stock || 0;
            const isOutOfStock = stock === 0;

            if (isOutOfStock) {
                // Hết hàng - hiển thị với dấu X và disabled
                return `
                    <button class="size-btn w-10 h-10 border border-gray-300 bg-gray-100 text-gray-400 text-sm flex items-center justify-center relative cursor-not-allowed opacity-60" 
                            data-size="${sizeName}" 
                            data-stock="0"
                            disabled
                            title="Hết hàng">
                        <span class="line-through">${sizeName}</span>
                        <div class="absolute inset-0 flex items-center justify-center">
                            <div class="w-full h-[1px] bg-red-500 rotate-45 absolute"></div>
                            <div class="w-full h-[1px] bg-red-500 -rotate-45 absolute"></div>
                        </div>
                    </button>
                `;
            } else {
                // Còn hàng - button bình thường
                const isFirst = index === 0;
                return `
                    <button class="size-btn w-10 h-10 border ${isFirst ? 'border-red-600 bg-white text-red-600 font-bold active-size relative' : 'border-gray-200 text-gray-600'} text-sm flex items-center justify-center hover:border-black transition" 
                            data-size="${sizeName}"
                            data-stock="${stock}"
                            title="Còn ${stock} sản phẩm">
                        ${sizeName}
                        ${isFirst ? `
                            <div class="size-active-triangle"></div>
                            <i class="fas fa-check size-check-icon"></i>
                        ` : ''}
                    </button>
                `;
            }
        }).join('');
    }

    private updateSizeButtons(variant: any): void {
        const container = document.getElementById('sizeButtonsContainer');
        if (!container) return;

        // Collect all unique sizes
        const allSizes = new Set<string>();
        variant.sizes?.forEach((size: any) => {
            allSizes.add(size.size);
        });

        // Sort sizes
        const sizeOrder = ['S', 'M', 'L', 'XL', '2XL', '3XL'];
        const sortedSizes = Array.from(allSizes).sort((a, b) => {
            const indexA = sizeOrder.indexOf(a);
            const indexB = sizeOrder.indexOf(b);
            if (indexA === -1) return 1;
            if (indexB === -1) return -1;
            return indexA - indexB;
        });

        // Render new buttons
        const buttonsHtml = sortedSizes.map((sizeName, index) => {
            const sizeData = variant.sizes?.find((s: any) => s.size === sizeName);
            const stock = sizeData?.stock || 0;
            const isOutOfStock = stock === 0;

            if (isOutOfStock) {
                return `
                    <button class="size-btn w-10 h-10 border border-gray-300 bg-gray-100 text-gray-400 text-sm flex items-center justify-center relative cursor-not-allowed opacity-60" 
                            data-size="${sizeName}" 
                            data-stock="0"
                            disabled
                            title="Hết hàng">
                        <span class="line-through">${sizeName}</span>
                        <div class="absolute inset-0 flex items-center justify-center">
                            <div class="w-full h-[1px] bg-red-500 rotate-45 absolute"></div>
                            <div class="w-full h-[1px] bg-red-500 -rotate-45 absolute"></div>
                        </div>
                    </button>
                `;
            } else {
                const isFirst = index === 0;
                return `
                    <button class="size-btn w-10 h-10 border ${isFirst ? 'border-red-600 bg-white text-red-600 font-bold active-size relative' : 'border-gray-200 text-gray-600'} text-sm flex items-center justify-center hover:border-black transition" 
                            data-size="${sizeName}"
                            data-stock="${stock}"
                            title="Còn ${stock} sản phẩm">
                        ${sizeName}
                        ${isFirst ? `
                            <div class="size-active-triangle"></div>
                            <i class="fas fa-check size-check-icon"></i>
                        ` : ''}
                    </button>
                `;
            }
        }).join('');

        container.innerHTML = buttonsHtml;

        // Re-bind size button events
        this.bindSizeButtonEvents();

        // Update selected size name
        const firstAvailableSize = sortedSizes.find(sizeName => {
            const sizeData = variant.sizes?.find((s: any) => s.size === sizeName);
            return (sizeData?.stock || 0) > 0;
        });
        
        const selectedSizeNameEl = document.getElementById('selectedSizeName');
        if (selectedSizeNameEl) {
            selectedSizeNameEl.textContent = firstAvailableSize || 'Hết hàng';
        }
    }

   
    private bindSizeButtonEvents(): void {
        const sizeBtns = document.querySelectorAll('.size-btn:not([disabled])');
        sizeBtns.forEach(btn => {
            btn.addEventListener('click', function (this: HTMLElement) {
                const sizeName = this.getAttribute('data-size');
                
                // Remove active from all
                sizeBtns.forEach(b => {
                    b.classList.remove('border-red-600', 'bg-white', 'text-red-600', 'font-bold', 'active-size', 'relative');
                    b.classList.add('border-gray-200', 'text-gray-600');
                    b.innerHTML = b.getAttribute('data-size') || '';
                });

                // Add active to clicked
                this.classList.remove('border-gray-200', 'text-gray-600', 'hover:border-black');
                this.classList.add('border-red-600', 'bg-white', 'text-red-600', 'font-bold', 'active-size', 'relative');
                this.innerHTML = `
                    ${sizeName}
                    <div class="size-active-triangle"></div>
                    <i class="fas fa-check size-check-icon"></i>
                `;

                // Update selected size name
                const selectedSizeNameEl = document.getElementById('selectedSizeName');
                if (selectedSizeNameEl) {
                    selectedSizeNameEl.textContent = sizeName || '';
                }
            });
        });
    }
}
