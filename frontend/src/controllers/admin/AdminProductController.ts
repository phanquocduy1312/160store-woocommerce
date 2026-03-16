import { AdminProductView } from "../../views/admin/AdminProductView.js";
import { AdminBaseView } from "../../views/admin/AdminBaseView.js";
import { ProductModel } from "../../models/ProductModel.js";
import { CategoryModel } from "../../models/CategoryModel.js";

export class AdminProductController {
    private view: AdminProductView;
    private baseLayout: AdminBaseView;
    private productModel: ProductModel;
    private categoryModel: CategoryModel;
    private products: any[] = [];
    private categories: any[] = [];
    private currentPage: number = 1;
    private editingProduct: any = null;

    constructor() {
        this.view = new AdminProductView();
        this.baseLayout = new AdminBaseView();
        this.productModel = new ProductModel();
        this.categoryModel = new CategoryModel();
    }

    async init(page: number = 1): Promise<void> {
        this.currentPage = page;
        
        await Promise.all([
            this.productModel.initialize(page, 20),
            this.categoryModel.initialize()
        ]);
        
        this.products = this.productModel.getAllProducts();
        this.categories = this.categoryModel.getAllCategoriesFlatWithMeta();
    }

    render(): string {
        const content = this.view.renderContent(this.products, this.productModel.getPagination());
        return this.baseLayout.render(content, 'products');
    }

    bindEvents(): void {
        this.baseLayout.bindEvents();
        this.bindProductEvents();
    }

    private bindProductEvents(): void {
        // Add product button
        const addBtn = document.getElementById('btnAddProduct');
        addBtn?.addEventListener('click', () => this.openModal());

        // Edit buttons
        document.querySelectorAll('.edit-product-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const id = (e.currentTarget as HTMLElement).dataset.id;
                if (id) {
                    console.log('Fetching product with ID:', id);
                    const product = await this.productModel.getProductById(id);
                    console.log('Received product data:', product);
                    if (product) {
                        this.openModal(product);
                    } else {
                        alert('Không tìm thấy sản phẩm');
                    }
                }
            });
        });

        // Delete buttons
        document.querySelectorAll('.delete-product-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const id = (e.currentTarget as HTMLElement).dataset.id;
                if (id && confirm('Bạn có chắc chắn muốn xóa sản phẩm này?')) {
                    await this.deleteProduct(id);
                }
            });
        });

        // Pagination buttons
        document.querySelectorAll('.pagination-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const page = parseInt((e.currentTarget as HTMLElement).dataset.page || '1');
                if (!(e.currentTarget as HTMLButtonElement).disabled) {
                    await this.init(page);
                    await this.refresh();
                }
            });
        });
    }

    private openModal(product?: any): void {
        this.editingProduct = product || null;
        const modal = document.getElementById('product-modal');
        const modalContent = document.getElementById('modal-content');
        const form = document.getElementById('product-form') as HTMLFormElement;
        const title = document.getElementById('modal-title');
        
        if (!modal || !modalContent || !form) return;

        // Reset form
        form.reset();
        const variantsContainer = document.getElementById('variants-container');
        if (variantsContainer) variantsContainer.innerHTML = '';

        // Scroll modal to top
        modalContent.scrollTop = 0;

        // Set title
        if (title) {
            title.textContent = product ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới';
        }

        // Populate categories
        this.populateCategories();

        // Show modal first
        modal.classList.remove('hidden');
        setTimeout(() => modalContent.classList.remove('translate-x-full'), 10);
        document.body.style.overflow = 'hidden';

        // Bind modal events FIRST
        this.bindModalEvents();

        // Then populate form if editing (after a small delay to ensure events are bound)
        setTimeout(() => {
            if (product) {
                this.populateForm(product);
            } else {
                // Add one default variant for new product
                this.addVariantRow(0);
            }
            // Scroll to top again after populating
            modalContent.scrollTop = 0;
        }, 100);
    }

    private populateCategories(): void {
        const select = document.getElementById('category-select') as HTMLSelectElement;
        if (!select) return;

        select.innerHTML = '<option value="">Chọn danh mục</option>' +
            this.categories.map(cat => `<option value="${cat.id}">${cat.name}</option>`).join('');
    }

    private populateForm(product: any): void {
        const form = document.getElementById('product-form') as HTMLFormElement;
        if (!form) return;

        console.log('Populating form with product:', product);

        // Basic info - use raw values
        (document.getElementById('product-id') as HTMLInputElement).value = product.id || product._id;
        (form.querySelector('[name="name"]') as HTMLInputElement).value = product.name || '';
        (form.querySelector('[name="price"]') as HTMLInputElement).value = product.priceRaw || product.price || '';
        (form.querySelector('[name="description"]') as HTMLTextAreaElement).value = product.description || '';

        // Category - use categoryId
        const categorySelect = document.getElementById('category-select') as HTMLSelectElement;
        if (categorySelect) {
            const categoryId = product.categoryId || (typeof product.category === 'object' ? product.category._id : product.category);
            console.log('Setting category:', categoryId);
            categorySelect.value = categoryId;
        }

        // Badges - map Vietnamese to English (case insensitive)
        const badgeMap: any = {
            'HÀNG MỚI': 'NEW',
            'hàng mới': 'NEW',
            'Hàng mới': 'NEW',
            'NEW': 'NEW',
            'SALE': 'SALE',
            'Sale': 'SALE',
            'sale': 'SALE',
            'AIRFLEX': 'AIRFLEX',
            'Airflex': 'AIRFLEX',
            'airflex': 'AIRFLEX'
        };

        if (product.badges && Array.isArray(product.badges)) {
            product.badges.forEach((badge: string) => {
                const englishBadge = badgeMap[badge] || badge;
                const checkbox = form.querySelector(`[name="badge"][value="${englishBadge}"]`) as HTMLInputElement;
                if (checkbox) {
                    console.log('Checking badge:', badge, '->', englishBadge);
                    checkbox.checked = true;
                    // Trigger change event to enable salePrice if SALE
                    if (englishBadge === 'SALE') {
                        checkbox.dispatchEvent(new Event('change'));
                    }
                }
            });
        }

        // Sale price - use raw value
        setTimeout(() => {
            const salePriceInput = form.querySelector('[name="salePrice"]') as HTMLInputElement;
            const salePrice = product.salePriceRaw || product.salePrice;
            if (salePriceInput && salePrice && salePrice > 0) {
                console.log('Setting salePrice:', salePrice);
                salePriceInput.value = salePrice;
            }
        }, 150);

        // Variants - use variantRaw if available
        const variantsData = product.variantRaw || product.variants;
        if (variantsData && variantsData.length > 0) {
            console.log('Adding variants:', variantsData.length);
            
            // Collect all unique sizes from all variants
            const allSizes = new Set<string>();
            variantsData.forEach((variant: any) => {
                if (variant.sizes && variant.sizes.length > 0) {
                    variant.sizes.forEach((size: any) => {
                        allSizes.add(size.size);
                    });
                }
            });

            // Check the appropriate size checkboxes
            if (allSizes.size > 0) {
                document.querySelectorAll('.global-size-checkbox').forEach(cb => {
                    const checkbox = cb as HTMLInputElement;
                    checkbox.checked = allSizes.has(checkbox.value);
                });
            }
            
            // Add variants with their size data
            variantsData.forEach((variant: any, index: number) => {
                this.addVariantRow(index, variant);
            });
        } else {
            // Add default variant
            this.addVariantRow(0);
        }

        // Size guide
        if (product.imageSizeGuide && product.imageSizeGuide.url) {
            const sizeGuidePreview = document.getElementById('size-guide-preview') as HTMLImageElement;
            if (sizeGuidePreview) {
                sizeGuidePreview.src = product.imageSizeGuide.url;
                sizeGuidePreview.classList.remove('hidden');
            }
        }
    }

    private bindModalEvents(): void {
        const modal = document.getElementById('product-modal');
        const modalContent = document.getElementById('modal-content');
        const form = document.getElementById('product-form') as HTMLFormElement;

        const closeModal = () => {
            modalContent?.classList.add('translate-x-full');
            setTimeout(() => {
                modal?.classList.add('hidden');
                document.body.style.overflow = '';
                this.editingProduct = null;
            }, 300);
        };

        // Close buttons
        document.getElementById('close-modal-btn')?.addEventListener('click', closeModal);
        document.getElementById('modal-backdrop')?.addEventListener('click', closeModal);
        document.getElementById('cancel-modal-btn')?.addEventListener('click', closeModal);

        // SALE badge toggle
        const saleBadge = document.getElementById('sale-badge-checkbox') as HTMLInputElement;
        const salePriceInput = document.getElementById('sale-price-input') as HTMLInputElement;
        
        if (saleBadge && salePriceInput) {
            const toggleSalePrice = () => {
                if (saleBadge.checked) {
                    salePriceInput.disabled = false;
                    salePriceInput.required = true;
                } else {
                    salePriceInput.disabled = true;
                    salePriceInput.required = false;
                    salePriceInput.value = '';
                }
            };
            
            toggleSalePrice();
            saleBadge.addEventListener('change', toggleSalePrice);
        }

        // Size guide preview
        const sizeGuideInput = document.getElementById('size-guide-input') as HTMLInputElement;
        const sizeGuidePreview = document.getElementById('size-guide-preview') as HTMLImageElement;
        
        if (sizeGuideInput && sizeGuidePreview) {
            sizeGuideInput.addEventListener('change', (e) => {
                const file = (e.target as HTMLInputElement).files?.[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (e) => {
                        sizeGuidePreview.src = e.target?.result as string;
                        sizeGuidePreview.classList.remove('hidden');
                    };
                    reader.readAsDataURL(file);
                }
            });
        }

        // Add variant button - remove old listener first
        const addVariantBtn = document.getElementById('add-variant-btn');
        if (addVariantBtn) {
            // Clone and replace to remove all old listeners
            const newBtn = addVariantBtn.cloneNode(true);
            addVariantBtn.parentNode?.replaceChild(newBtn, addVariantBtn);
            
            newBtn.addEventListener('click', () => {
                const container = document.getElementById('variants-container');
                const count = container?.querySelectorAll('.variant-item').length || 0;
                this.addVariantRow(count);
            });
        }

        // Listen to size checkbox changes to regenerate variant tables
        document.querySelectorAll('.global-size-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', () => {
                this.regenerateAllVariantSizeTables();
            });
        });

        // Form submit
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.handleSubmit(form);
            closeModal();
        });
    }

    private getSelectedSizes(): string[] {
        const sizes: string[] = [];
        document.querySelectorAll('.global-size-checkbox:checked').forEach(cb => {
            sizes.push((cb as HTMLInputElement).value);
        });
        return sizes;
    }

    private regenerateAllVariantSizeTables(): void {
        document.querySelectorAll('.variant-item').forEach((variantEl, index) => {
            const tbody = variantEl.querySelector('.variant-size-tbody');
            if (!tbody) return;

            // Get existing data
            const existingData: any = {};
            tbody.querySelectorAll('tr').forEach(row => {
                const size = (row.querySelector('.size-name') as HTMLInputElement)?.value;
                const sku = (row.querySelector('.size-sku') as HTMLInputElement)?.value;
                const stock = (row.querySelector('.size-stock') as HTMLInputElement)?.value;
                if (size) {
                    existingData[size] = { sku, stock };
                }
            });

            // Regenerate with selected sizes
            tbody.innerHTML = '';
            const selectedSizes = this.getSelectedSizes();
            selectedSizes.forEach(size => {
                const data = existingData[size] || { sku: '', stock: 0 };
                tbody.insertAdjacentHTML('beforeend', this.renderSizeRowForVariant(size, data));
            });
        });
    }

    private renderSizeRowForVariant(size: string, data?: any): string {
        return `
            <tr>
                <td class="px-4 py-3">
                    <input type="text" class="size-name w-full h-10 px-3 border-2 border-gray-300 rounded-lg text-base bg-gray-50" 
                        value="${size}" readonly>
                </td>
                <td class="px-4 py-3">
                    <input type="text" class="size-sku w-full h-10 px-3 border-2 border-gray-300 rounded-lg text-base focus:outline-none focus:ring-2 focus:ring-blue-500" 
                        value="${data?.sku || ''}" placeholder="SKU">
                </td>
                <td class="px-4 py-3">
                    <input type="number" class="size-stock w-full h-10 px-3 border-2 border-gray-300 rounded-lg text-base focus:outline-none focus:ring-2 focus:ring-blue-500" 
                        value="${data?.stock || 0}" min="0" required>
                </td>
            </tr>
        `;
    }

    private addGlobalSizeRow(data?: any): void {
        const tbody = document.getElementById('global-sizes-tbody');
        if (!tbody) return;

        const row = document.createElement('tr');
        row.innerHTML = `
            <td class="px-4 py-3">
                <input type="text" class="global-size-name w-full h-11 px-4 border-2 border-gray-300 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-blue-500" 
                    value="${data?.size || ''}" required placeholder="S, M, L, XL...">
            </td>
            <td class="px-4 py-3">
                <input type="number" class="global-size-stock w-full h-11 px-4 border-2 border-gray-300 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-blue-500" 
                    value="${data?.stock || 0}" min="0" required>
            </td>
            <td class="px-4 py-3 text-center">
                <button type="button" class="remove-global-size-btn w-10 h-10 flex items-center justify-center text-gray-400 hover:text-red-600 rounded-xl transition-colors">
                    <i class="fas fa-times"></i>
                </button>
            </td>
        `;

        tbody.appendChild(row);

        // Bind remove button
        row.querySelector('.remove-global-size-btn')?.addEventListener('click', () => {
            if (tbody.querySelectorAll('tr').length > 1) {
                row.remove();
            } else {
                alert('Phải có ít nhất 1 size');
            }
        });
    }

    private addVariantRow(index: number, data?: any): void {
        const container = document.getElementById('variants-container');
        if (!container) return;

        const color = data?.color || '';
        const imageUrl = data?.image?.url || '';
        const gallery = data?.gallery || [];
        const sizes = data?.sizes || [];

        // Get selected sizes
        const selectedSizes = this.getSelectedSizes();

        // Build size table rows
        let sizeTableRows = '';
        selectedSizes.forEach(size => {
            const sizeData = sizes.find((s: any) => s.size === size);
            sizeTableRows += this.renderSizeRowForVariant(size, sizeData);
        });

        const html = `
            <div class="variant-item border-2 border-gray-200 rounded-xl p-6 mb-5 bg-gray-50" data-index="${index}">
                <div class="flex items-center justify-between mb-5">
                    <h5 class="text-base font-semibold text-gray-900">Màu ${index + 1}</h5>
                    <button type="button" class="remove-variant-btn text-red-600 hover:text-red-700 text-base font-medium">
                        <i class="fas fa-trash mr-1"></i> Xóa
                    </button>
                </div>

                <input type="hidden" class="existing-image-url" value="${imageUrl}">
                ${gallery.length > 0 ? `<input type="hidden" class="existing-gallery" value='${JSON.stringify(gallery)}'>` : ''}

                <div class="space-y-5">
                    <div>
                        <label class="block text-base font-medium text-gray-700 mb-2">Tên màu *</label>
                        <input type="text" class="variant-color w-full h-12 px-4 border-2 border-gray-300 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-blue-500" 
                            value="${color}" required placeholder="VD: Đen, Trắng, Xanh navy">
                    </div>

                    <div>
                        <label class="block text-base font-medium text-gray-700 mb-2">Ảnh màu ${imageUrl ? '(Đã có ảnh)' : '*'}</label>
                        <div class="flex items-start gap-4">
                            ${imageUrl ? `
                                <div class="w-24 h-24 rounded-xl overflow-hidden border-2 border-gray-300 flex-shrink-0">
                                    <img src="${imageUrl}" class="w-full h-full object-cover">
                                </div>
                            ` : ''}
                            <div class="flex-1">
                                <input type="file" accept="image/*" class="variant-image w-full text-base file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-base file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100">
                                ${imageUrl ? '<p class="text-sm text-gray-500 mt-1">Chọn file mới để thay đổi ảnh chính</p>' : ''}
                            </div>
                        </div>
                    </div>

                    <div>
                        <label class="block text-base font-medium text-gray-700 mb-2">Ảnh phụ (Gallery)</label>
                        <input type="file" accept="image/*" multiple class="variant-gallery w-full text-base file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-base file:font-medium file:bg-green-50 file:text-green-700 hover:file:bg-green-100">
                        <p class="text-sm text-gray-500 mt-1">Chọn nhiều ảnh để thêm vào gallery</p>
                    </div>

                    ${gallery.length > 0 ? `
                        <div>
                            <label class="block text-base font-medium text-gray-700 mb-2">Ảnh phụ hiện tại (${gallery.length} ảnh)</label>
                            <div class="grid grid-cols-4 gap-3">
                                ${gallery.map((img: any) => `
                                    <div class="relative group">
                                        <div class="w-full aspect-square rounded-lg overflow-hidden border-2 border-gray-200">
                                            <img src="${img.url}" class="w-full h-full object-cover">
                                        </div>
                                        <div class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                                            <span class="text-white text-xs">Ảnh phụ</span>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                            <p class="text-sm text-gray-500 mt-2">Các ảnh phụ sẽ được giữ nguyên. Thêm ảnh mới sẽ được nối vào cuối.</p>
                        </div>
                    ` : ''}

                    <div>
                        <label class="flex items-center gap-3 cursor-pointer p-4 bg-blue-50 border-2 border-blue-200 rounded-xl hover:bg-blue-100 transition-colors">
                            <input type="checkbox" class="variant-is-main w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500" ${data?.isMain || index === 0 ? 'checked' : ''}>
                            <div>
                                <span class="text-base font-semibold text-blue-900">Đặt làm màu chính</span>
                                <p class="text-sm text-blue-700">Màu này sẽ hiển thị đầu tiên trên trang sản phẩm</p>
                            </div>
                        </label>
                    </div>

                    <div>
                        <label class="block text-base font-medium text-gray-700 mb-3">SKU và số lượng theo size</label>
                        <div class="overflow-x-auto">
                            <table class="w-full border-2 border-gray-300 rounded-lg">
                                <thead class="bg-gray-100">
                                    <tr>
                                        <th class="px-4 py-3 text-left text-sm font-semibold text-gray-700">Size</th>
                                        <th class="px-4 py-3 text-left text-sm font-semibold text-gray-700">SKU</th>
                                        <th class="px-4 py-3 text-left text-sm font-semibold text-gray-700">Số lượng</th>
                                    </tr>
                                </thead>
                                <tbody class="variant-size-tbody divide-y divide-gray-200">
                                    ${sizeTableRows}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        `;

        container.insertAdjacentHTML('beforeend', html);

        // Bind remove button
        const variantItem = container.querySelector(`[data-index="${index}"]`);
        variantItem?.querySelector('.remove-variant-btn')?.addEventListener('click', () => {
            if (container.querySelectorAll('.variant-item').length > 1) {
                variantItem.remove();
            } else {
                alert('Phải có ít nhất 1 màu');
            }
        });

        // Bind main variant checkbox - only one can be checked
        const mainCheckbox = variantItem?.querySelector('.variant-is-main') as HTMLInputElement;
        mainCheckbox?.addEventListener('change', (e) => {
            if ((e.target as HTMLInputElement).checked) {
                // Uncheck all other main checkboxes
                document.querySelectorAll('.variant-is-main').forEach(cb => {
                    if (cb !== e.target) {
                        (cb as HTMLInputElement).checked = false;
                    }
                });
            }
        });

        // Bind image preview for main image
        const imageInput = variantItem?.querySelector('.variant-image') as HTMLInputElement;
        imageInput?.addEventListener('change', (e) => {
            const file = (e.target as HTMLInputElement).files?.[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    // Find or create preview container
                    let previewContainer = variantItem?.querySelector('.main-image-preview-container');
                    if (!previewContainer) {
                        const label = variantItem?.querySelector('.variant-image')?.closest('div')?.previousElementSibling;
                        if (label) {
                            label.textContent = 'Ảnh màu (Xem trước)';
                        }
                        
                        const flexContainer = variantItem?.querySelector('.variant-image')?.closest('.flex');
                        if (flexContainer) {
                            const existingPreview = flexContainer.querySelector('.w-24');
                            if (existingPreview) {
                                existingPreview.remove();
                            }
                            
                            previewContainer = document.createElement('div');
                            previewContainer.className = 'main-image-preview-container w-24 h-24 rounded-xl overflow-hidden border-2 border-blue-500 flex-shrink-0 ring-2 ring-blue-200';
                            flexContainer.insertBefore(previewContainer, flexContainer.firstChild);
                        }
                    }
                    
                    if (previewContainer && event.target?.result) {
                        previewContainer.innerHTML = `<img src="${event.target.result}" class="w-full h-full object-cover">`;
                    }
                };
                reader.readAsDataURL(file);
            }
        });

        // Bind gallery preview
        const galleryInput = variantItem?.querySelector('.variant-gallery') as HTMLInputElement;
        galleryInput?.addEventListener('change', (e) => {
            const files = (e.target as HTMLInputElement).files;
            if (files && files.length > 0) {
                // Find or create gallery preview container
                let galleryPreviewContainer = variantItem?.querySelector('.gallery-preview-container');
                if (!galleryPreviewContainer) {
                    galleryPreviewContainer = document.createElement('div');
                    galleryPreviewContainer.className = 'gallery-preview-container mt-3';
                    galleryPreviewContainer.innerHTML = `
                        <label class="block text-base font-medium text-gray-700 mb-2">Xem trước ảnh phụ mới (${files.length} ảnh)</label>
                        <div class="grid grid-cols-4 gap-3 new-gallery-preview"></div>
                    `;
                    galleryInput.parentElement?.appendChild(galleryPreviewContainer);
                }

                const previewGrid = galleryPreviewContainer.querySelector('.new-gallery-preview');
                if (previewGrid) {
                    previewGrid.innerHTML = '';
                    const label = galleryPreviewContainer.querySelector('label');
                    if (label) {
                        label.textContent = `Xem trước ảnh phụ mới (${files.length} ảnh)`;
                    }

                    Array.from(files).forEach((file, idx) => {
                        const reader = new FileReader();
                        reader.onload = (event) => {
                            if (event.target?.result) {
                                const previewItem = document.createElement('div');
                                previewItem.className = 'relative group';
                                previewItem.innerHTML = `
                                    <div class="w-full aspect-square rounded-lg overflow-hidden border-2 border-blue-500 ring-2 ring-blue-200">
                                        <img src="${event.target.result}" class="w-full h-full object-cover">
                                    </div>
                                    <div class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                                        <span class="text-white text-xs font-semibold">Ảnh mới ${idx + 1}</span>
                                    </div>
                                `;
                                previewGrid.appendChild(previewItem);
                            }
                        };
                        reader.readAsDataURL(file);
                    });
                }
            }
        });
    }

    private async handleSubmit(form: HTMLFormElement): Promise<void> {
        const productId = (document.getElementById('product-id') as HTMLInputElement).value;

        // Collect form data
        const name = (form.querySelector('[name="name"]') as HTMLInputElement).value;
        const category = (form.querySelector('[name="category"]') as HTMLSelectElement).value;
        const price = (form.querySelector('[name="price"]') as HTMLInputElement).value;
        const salePriceInput = (form.querySelector('[name="salePrice"]') as HTMLInputElement);
        const salePrice = salePriceInput.disabled ? '' : salePriceInput.value;
        const description = (form.querySelector('[name="description"]') as HTMLTextAreaElement).value;

        // Collect badges - convert to Vietnamese
        const badges: string[] = [];
        const badgeMapping: { [key: string]: string } = {
            'NEW': 'Hàng mới',
            'SALE': 'Sale',
            'AIRFLEX': 'Airflex'
        };
        
        form.querySelectorAll('[name="badge"]:checked').forEach(cb => {
            const value = (cb as HTMLInputElement).value;
            badges.push(badgeMapping[value] || value); // Convert to Vietnamese
        });

        // Collect variants
        const variants: any[] = [];
        let hasNewImages = false;
        let hasNewGalleryImages = false;
        
        document.querySelectorAll('.variant-item').forEach((variantEl, index) => {
            const color = (variantEl.querySelector('.variant-color') as HTMLInputElement).value;
            const imageFile = (variantEl.querySelector('.variant-image') as HTMLInputElement).files?.[0];
            const galleryFiles = (variantEl.querySelector('.variant-gallery') as HTMLInputElement).files;
            const existingImageUrl = (variantEl.querySelector('.existing-image-url') as HTMLInputElement).value;
            const existingGalleryInput = variantEl.querySelector('.existing-gallery') as HTMLInputElement;
            const existingGallery = existingGalleryInput ? JSON.parse(existingGalleryInput.value) : [];
            const isMain = (variantEl.querySelector('.variant-is-main') as HTMLInputElement).checked;

            if (imageFile) hasNewImages = true;
            if (galleryFiles && galleryFiles.length > 0) hasNewGalleryImages = true;

            const sizes: any[] = [];
            variantEl.querySelectorAll('.variant-size-tbody tr').forEach(sizeRow => {
                sizes.push({
                    size: (sizeRow.querySelector('.size-name') as HTMLInputElement).value,
                    sku: (sizeRow.querySelector('.size-sku') as HTMLInputElement).value,
                    stock: parseInt((sizeRow.querySelector('.size-stock') as HTMLInputElement).value) || 0
                });
            });

            variants.push({
                color,
                existingImageUrl,
                existingGallery,
                hasNewImage: !!imageFile,
                hasNewGallery: galleryFiles && galleryFiles.length > 0,
                galleryCount: galleryFiles ? galleryFiles.length : 0,
                sizes,
                isMain
            });
        });

        // Prepare data to send
        const dataToSend: any = {
            name,
            category,
            price: parseInt(price),
            description,
            badges
        };

        // Only add salePrice if it has value
        if (salePrice && parseInt(salePrice) > 0) {
            dataToSend.salePrice = parseInt(salePrice);
        } else {
            dataToSend.salePrice = 0;
        }

        // If editing and no new images, send as JSON
        if (productId && !hasNewImages && !hasNewGalleryImages) {
            // Merge with existing product data
            if (this.editingProduct) {
                // Use variantRaw which has the full image object structure
                const existingVariants = this.editingProduct.variantRaw || this.editingProduct.variants;
                console.log('Editing product variants:', existingVariants);
                console.log('Current variants before merge:', variants);
                
                // Keep existing images and gallery for all variants
                variants.forEach((v, i) => {
                    // Always keep existing image since we're not uploading new ones
                    if (existingVariants[i]) {
                        console.log(`Variant ${i} - keeping image:`, existingVariants[i].image);
                        v.image = existingVariants[i].image;
                    }
                    // Keep existing gallery
                    if (v.existingGallery && v.existingGallery.length > 0) {
                        v.gallery = v.existingGallery;
                    }
                    // Clean up temporary fields
                    delete v.hasNewImage;
                    delete v.hasNewGallery;
                    delete v.galleryCount;
                    delete v.existingImageUrl;
                    delete v.existingGallery;
                });
                
                console.log('Variants after merge:', variants);
            }

            dataToSend.variants = variants;
            
            console.log('Sending JSON data:', dataToSend);

            try {
                (window as any).Swal.fire({
                    title: 'Đang xử lý...',
                    allowOutsideClick: false,
                    didOpen: () => (window as any).Swal.showLoading()
                });

                const result = await this.productModel.updateProduct(productId, dataToSend);

                if (result.success) {
                    (window as any).Swal.fire({
                        icon: 'success',
                        title: 'Thành công!',
                        text: 'Cập nhật sản phẩm thành công',
                        timer: 1500,
                        showConfirmButton: false
                    });
                    await this.init(this.currentPage);
                    await this.refresh();
                } else {
                    throw new Error(result.message || 'Có lỗi xảy ra');
                }
            } catch (error: any) {
                (window as any).Swal.fire({
                    icon: 'error',
                    title: 'Lỗi!',
                    text: error.message || 'Có lỗi xảy ra khi cập nhật sản phẩm'
                });
            }
        } else {
            // Has new images or creating new product - use FormData
            const formData = new FormData();
            
            if (productId) formData.append('id', productId);
            formData.append('name', name);
            formData.append('category', category);
            formData.append('price', price);
            if (salePrice) formData.append('salePrice', salePrice);
            if (description) formData.append('description', description);
            // Always send badges, even if empty
            formData.append('badges', JSON.stringify(badges));

            // When editing, preserve existing images for variants without new images
            if (productId && this.editingProduct) {
                // Use variantRaw which has the full image object structure
                const existingVariants = this.editingProduct.variantRaw || this.editingProduct.variants;
                
                variants.forEach((v, i) => {
                    // If no new image, keep the existing one
                    if (!v.hasNewImage && existingVariants[i]) {
                        v.image = existingVariants[i].image;
                    }
                    // If no new gallery, keep the existing one
                    if (!v.hasNewGallery && v.existingGallery && v.existingGallery.length > 0) {
                        v.gallery = v.existingGallery;
                    }
                });
            }

            // Clean up variants before sending
            const cleanedVariants = variants.map(v => {
                const cleaned = { ...v };
                delete cleaned.hasNewImage;
                delete cleaned.hasNewGallery;
                delete cleaned.galleryCount;
                delete cleaned.existingImageUrl;
                delete cleaned.existingGallery;
                return cleaned;
            });

            // Add variants
            formData.append('variants', JSON.stringify(cleanedVariants));

            // Add variant images and gallery
            document.querySelectorAll('.variant-item').forEach((variantEl, index) => {
                const imageFile = (variantEl.querySelector('.variant-image') as HTMLInputElement).files?.[0];
                if (imageFile) {
                    formData.append(`variant_image_${index}`, imageFile);
                }
                
                // Add gallery images
                const galleryFiles = (variantEl.querySelector('.variant-gallery') as HTMLInputElement).files;
                if (galleryFiles && galleryFiles.length > 0) {
                    for (let i = 0; i < galleryFiles.length; i++) {
                        formData.append(`variant_gallery_${index}`, galleryFiles[i]);
                    }
                }
            });

            try {
                (window as any).Swal.fire({
                    title: 'Đang xử lý...',
                    allowOutsideClick: false,
                    didOpen: () => (window as any).Swal.showLoading()
                });

                let result;
                if (productId) {
                    result = await this.productModel.updateProduct(productId, formData);
                } else {
                    result = await this.productModel.addProduct(formData);
                }

                if (result.success) {
                    (window as any).Swal.fire({
                        icon: 'success',
                        title: 'Thành công!',
                        text: productId ? 'Cập nhật sản phẩm thành công' : 'Thêm sản phẩm thành công',
                        timer: 1500,
                        showConfirmButton: false
                    });
                    await this.init(this.currentPage);
                    await this.refresh();
                } else {
                    throw new Error(result.message || 'Có lỗi xảy ra');
                }
            } catch (error: any) {
                (window as any).Swal.fire({
                    icon: 'error',
                    title: 'Lỗi!',
                    text: error.message || 'Có lỗi xảy ra khi lưu sản phẩm'
                });
            }
        }
    }

    private async deleteProduct(id: string): Promise<void> {
        try {
            const success = await this.productModel.deleteProduct(id);
            if (success) {
                (window as any).Swal.fire({
                    icon: 'success',
                    title: 'Đã xóa!',
                    text: 'Xóa sản phẩm thành công',
                    timer: 1500,
                    showConfirmButton: false
                });
                await this.init(this.currentPage);
                await this.refresh();
            } else {
                throw new Error('Không thể xóa sản phẩm');
            }
        } catch (error: any) {
            (window as any).Swal.fire({
                icon: 'error',
                title: 'Lỗi!',
                text: error.message || 'Có lỗi xảy ra khi xóa sản phẩm'
            });
        }
    }

    private async refresh(): Promise<void> {
        const mainContent = document.getElementById('main-content');
        if (mainContent) {
            mainContent.innerHTML = this.view.renderContent(this.products, this.productModel.getPagination());
            this.bindProductEvents();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }
}
