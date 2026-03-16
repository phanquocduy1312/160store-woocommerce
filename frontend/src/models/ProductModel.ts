import type { Product, Combo } from "./Product.js";
import { API_BASE_URL } from "../config.js";

export type { Product, Combo } from "./Product.js";

export class ProductModel {
    private products: Product[] = [];
    private pagination: { 
        currentPage: number; 
        totalPages: number; 
        totalItems: number; 
        limit: number;
        stats?: { total: number; active: number; lowStock: number; bestSellers: number };
    } = {
        currentPage: 1,
        totalPages: 1,
        totalItems: 0,
        limit: 10,
        stats: { total: 0, active: 0, lowStock: 0, bestSellers: 0 }
    };

    async initialize(page: number = 1, limit: number = 10, category?: string, search?: string, sort?: string): Promise<void> {
        try {
            let url = `${API_BASE_URL}/api/product?page=${page}&limit=${limit}`;
            if (category) url += `&category=${category}`;
            if (search) url += `&search=${search}`;
            if (sort) url += `&sort=${sort}`;

            const response = await fetch(url);
            const result = await response.json();

            if (result.success && Array.isArray(result.data)) {
                this.products = result.data.map((item: any) => this.mapProduct(item));
                this.pagination = {
                    currentPage: result.currentPage || 1,
                    totalPages: result.totalPages || 1,
                    totalItems: result.count || 0,
                    limit: limit,
                    stats: result.stats || { total: 0, active: 0, lowStock: 0, bestSellers: 0 }
                };
                console.log("Fetched products:", this.products.length);
            } else {
                console.warn("API returned unsuccessful or empty data, using fallback/empty.");
                this.products = [];
                this.pagination.totalItems = 0;
                this.pagination.totalPages = 0;
                this.pagination.stats = { total: 0, active: 0, lowStock: 0, bestSellers: 0 };
            }
        } catch (error) {
            console.error("Failed to fetch products from backend:", error);
        }
    }

    getPagination() {
        return this.pagination;
    }

    private mapProduct(item: any): Product {
        const hasSale = !!item.salePrice && item.salePrice < item.price;
        const currentPrice = hasSale ? item.salePrice : item.price;
        const originalPrice = hasSale ? item.price : undefined;
        const discountPercentage = hasSale ? Math.round(((item.price - item.salePrice) / item.price) * 100) : 0;
        const discountString = hasSale ? `-${discountPercentage}%` : undefined;
        const mainVariant = item.variants?.find((v: any) => v.isMain) || item.variants?.[0];
        const imageUrl = mainVariant?.image?.url || 'https://placehold.co/400';
        const gallery = mainVariant?.gallery || [];
        const hoverImageUrl = (gallery.length > 0 && gallery[0]?.url) ? gallery[0].url : imageUrl;
        const categoryName = item.category?.name || item.category;
        return {
            id: item._id,
            _id: item._id,
            name: item.name,
            image: imageUrl,
            hoverImage: hoverImageUrl,
            price: new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(currentPrice).replace('₫', 'đ'),
            originalPrice: originalPrice ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(originalPrice).replace('₫', 'đ') : undefined,
            priceRaw: item.price,
            salePriceRaw: item.salePrice,
            salePrice: item.salePrice,
            variantRaw: item.variants,
            imageSizeGuide: item.imageSizeGuide,
            discount: discountString,
            badges: (item.badge || []).map((b: string) => b.toUpperCase()),
            soldCount: item.sold || 0,
            sold: item.sold || 0,
            salePercentage: item.salePercentage || Math.floor(Math.random() * 100), // Mock if missing
            isNew: (item.badge || []).some((b: string) => typeof b === 'string' && (b.toLowerCase().includes('new') || b.toLowerCase().includes('mới') || b.toLowerCase().includes('hàng mới'))),
            isSale: hasSale,
            isActive: item.isActive !== false,
            category: categoryName,
            categoryId: item.category?._id || (typeof item.category === 'object' ? item.category.id : item.category),
            createdAt: item.createdAt,
            description: item.description,
            rating: 4 + Math.random(), // Mock rating 4.0 - 5.0
            reviews: [
                { user: "Nguyễn Văn A", rating: 5, comment: "Sản phẩm rất đẹp, đóng gói cẩn thận.", createdAt: "20/10/2023" },
                { user: "Trần Thị B", rating: 4, comment: "Vải tốt, mặc mát, giao hàng nhanh.", createdAt: "15/10/2023" },
                { user: "Lê Văn C", rating: 5, comment: "Tuyệt vời! Sẽ ủng hộ shop tiếp.", createdAt: "10/10/2023" }
            ],
            variants: item.variants?.map((v: any) => ({
                color: v.color || 'Màu mặc định',
                image: v.image?.url || imageUrl,
                images: v.gallery?.map((g: any) => g.url) || [v.image?.url || imageUrl, "https://placehold.co/400x400/e0e0e0/ffffff?text=View2"],
                sizes: v.sizes, 
                isMain: v.isMain 
            })) || [
                    { color: "Trắng", image: imageUrl, images: [imageUrl, "https://placehold.co/400x400/e0e0e0/ffffff?text=White+Back"] },
                    { color: "Đen", image: "https://placehold.co/400x400/black/white?text=Black", images: ["https://placehold.co/400x400/black/white?text=Black", "https://placehold.co/400x400/333/fff?text=Black+Back"] }
                ]
        };
    }

    getProducts(): Product[] {
        if (this.products.length === 0) return this.getFallbackProducts();
        return this.products;
    }

    getAllProducts(): Product[] {
        if (this.products.length === 0) return this.getFallbackProducts();
        return this.products;
    }

    getNewArrivals(): Product[] {
        if (this.products.length === 0) return [];
        const news = this.products.filter(p => p.isNew);
        return news.length > 0 ? news : this.products;
    }

    getSaleProducts(): Product[] {
        if (this.products.length === 0) return [];
        const sales = this.products.filter(p => p.isSale);
        return sales.length > 0 ? sales : this.products;
    }

    getProductsByCategory(categoryName: string): Product[] {
        if (this.products.length === 0) return [];
        const normalize = (str: string) => {
            return str.normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .toLowerCase()
                .replace(/-/g, " ")
                .trim();
        };

        const target = normalize(categoryName); 

        const filtered = this.products.filter(p => {
            if (!p.category) return false;
            const catStr = typeof p.category === 'string' ? p.category : p.category.name;
            const pCat = normalize(catStr); 
            return pCat.includes(target) || target.includes(pCat);
        });

        return filtered;
    }

    getAirFlexProducts(): Product[] {
        if (this.products.length === 0) return [];
        return this.products.filter(p => p.badges.includes('AIRFLEX'));
    }

    getCombos(): Combo[] {
        return [
            { id: 1, name: "Combo 1", image: "./public/img/combo1.png" },
            { id: 2, name: "Combo 2", image: "./public/img/combo2.png" },
            { id: 3, name: "Combo 3", image: "./public/img/combo3.png" },
            { id: 4, name: "Combo 4", image: "./public/img/combo4.png" }
        ];
    }

    private getFallbackProducts(): Product[] {
        return [
            {
                id: 1,
                name: "Áo Thun Nam Năng Động AirFlex - Phối Màu Blue Ocean",
                image: "https://res.cloudinary.com/dhpjqsng9/image/upload/v1768748101/160_ao_thun_617-5_03247fc1fd154d1ebcb85c24ca879fb9_1024x1024_qb5ayp.jpg",
                hoverImage: "https://res.cloudinary.com/dhpjqsng9/image/upload/v1768748099/160_ao_thun_617-6_3d51be258b254de894df6b2fa47a5cf6_1024x1024_szt8xh.jpg",
                price: "350.000đ",
                badges: ["AIRFLEX", "Voucher 20K"],
                category: "Áo Thun"
            },
            {
                id: 2,
                name: "Quần Short Nam Co Giãn Thoải Mái",
                image: "https://res.cloudinary.com/dhpjqsng9/image/upload/v1768742977/quan-jeans-nam-icondenim-airflex-gon-nhe-linh-hoat-light-grey_c798739ad7de4e1b88c1c19dc37dcaf1_1024x1024_r0ziit.jpg",
                hoverImage: "https://res.cloudinary.com/dhpjqsng9/image/upload/v1768742977/qjid0286_-_akid0212_-_atid0718__3__bcd0b69a06e146469ec8d6791c9598e0_1024x1024_oqcgql.jpg",
                price: "299.000đ",
                badges: ["AIRFLEX", "Voucher 20K"],
                category: "Quần Short"
            },
            {
                id: 3,
                name: "Áo Polo Nam AirFlex Phối Bo Cổ Sang Trọng",
                image: "https://res.cloudinary.com/dhpjqsng9/image/upload/v1768559099/ao-polo-nam-icondenim-classic-trim-14_c4becd44bcfd49ac81cd42779f122506_1024x1024_fys4xg.jpg",
                hoverImage: "https://res.cloudinary.com/dhpjqsng9/image/upload/v1768559099/ao-polo-nam-icondenim-classic-trim-8_6c36c3eb19e14d5bbb953ef3a28bec85_1024x1024_fhynri.jpg",
                price: "385.000đ",
                badges: ["AIRFLEX", "Voucher 20K"],
                category: "Áo Polo"
            }
        ];
    }
    async getProductById(id: string): Promise<Product | undefined> {
        if (!id) return undefined;
        
        try {
            // Call API directly to get product by ID
            const response = await fetch(`${API_BASE_URL}/api/product/${id}`);
            const result = await response.json();
            
            if (result.success && result.data) {
                return this.mapProduct(result.data);
            }
            
            console.error("Product not found or API error:", result);
            return undefined;
        } catch (error) {
            console.error("Error fetching product by ID:", error);
            return undefined;
        }
    }

 

    async addProduct(formData: FormData): Promise<{ success: boolean; message?: string }> {
        try {
            const token = localStorage.getItem('adminToken'); 
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 60000); 

            const response = await fetch(`${API_BASE_URL}/api/product`, {
                method: 'POST',
                body: formData,
                signal: controller.signal
            });
            clearTimeout(timeoutId);

            const result = await response.json();
            if (result.success) {
                await this.initialize(); 
                return { success: true, message: result.message };
            }
            return { success: false, message: result.message || 'Lỗi không xác định từ server' };
        } catch (error: any) {
            console.error("Error adding product:", error);
            if (error.name === 'AbortError') {
                return { success: false, message: 'Hết thời gian chờ (Timeout). Kiểm tra kết nối mạng hoặc thử lại.' };
            }
            return { success: false, message: 'Lỗi kết nối server: ' + error };
        }
    }

    async updateProduct(id: string, data: FormData | any): Promise<{ success: boolean; message?: string }> {
        try {
            const token = localStorage.getItem('adminToken'); 
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 60000); 

            const isFormData = data instanceof FormData;
            
            const response = await fetch(`${API_BASE_URL}/api/product/${id}`, {
                method: 'PUT',
                headers: isFormData ? undefined : {
                    'Content-Type': 'application/json'
                },
                body: isFormData ? data : JSON.stringify(data),
                signal: controller.signal
            });
            clearTimeout(timeoutId);

            const result = await response.json();
            if (result.success) {
                await this.initialize();
                return { success: true, message: result.message };
            }
            return { success: false, message: result.message || 'Lỗi không xác định từ server' };
        } catch (error: any) {
            console.error("Error updating product:", error);
            if (error.name === 'AbortError') {
                return { success: false, message: 'Hết thời gian chờ (Timeout). Kiểm tra kết nối mạng hoặc thử lại.' };
            }
            return { success: false, message: 'Lỗi kết nối server: ' + error };
        }
    }

    async deleteProduct(id: string): Promise<boolean> {
        try {
            const token = localStorage.getItem('adminToken'); 
            const response = await fetch(`${API_BASE_URL}/api/product/${id}`, {
                method: 'DELETE'
                // No headers needed
            });
            const result = await response.json();
            if (result.success) {
                this.products = this.products.filter(p => String(p.id) !== String(id));
                return true;
            }
            return false;
        } catch (error) {
            console.error("Error deleting product:", error);
            return false;
        }
    }
}
