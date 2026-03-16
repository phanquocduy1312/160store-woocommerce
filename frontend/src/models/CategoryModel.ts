import { API_BASE_URL } from "../config.js";

export interface Category {
    id: string;
    name: string;
    slug?: string;
    image?: string;
    parentId?: string | null;
    children?: Category[]; 
}

export class CategoryModel {
    private categories: Category[] = [];
    private allCategories: Category[] = []; 
    private pagination: { currentPage: number; totalPages: number; totalItems: number; limit: number } = {
        currentPage: 1,
        totalPages: 1,
        totalItems: 0,
        limit: 10
    };

    async initialize(page: number = 1, limit: number = 10): Promise<void> {
        try {
            const response = await fetch(`${API_BASE_URL}/api/category?page=${page}&limit=${limit}`);
            const result = await response.json();

            if (result.success && Array.isArray(result.data)) {
                this.categories = result.data.map((item: any) => this.mapCategory(item));
                this.pagination = {
                    currentPage: result.currentPage || 1,
                    totalPages: result.totalPages || 1,
                    totalItems: result.count || 0,
                    limit: limit
                };
            } else {
                console.warn("API returned unsuccessful or empty category data.");
            }
        } catch (error) {
            console.error("Failed to fetch categories:", error);
        }
    }
    async fetchAllCategories(): Promise<void> {
        try {
            const response = await fetch(`${API_BASE_URL}/api/category?limit=500`);
            const result = await response.json();

            if (result.success && Array.isArray(result.data)) {
                this.allCategories = result.data.map((item: any) => this.mapCategory(item));
            }
        } catch (error) {
            console.error("Failed to fetch all categories:", error);
        }
    }

    private mapCategory(item: any): Category {
        let imageUrl = '';
        if (typeof item.image === 'string') {
            imageUrl = item.image;
        } else if (item.image && item.image.url) {
            imageUrl = item.image.url;
        }

        return {
            id: item._id || item.id,
            name: item.name,
            slug: item.slug,
            image: imageUrl,
            parentId: item.parentId,
            children: item.children ? item.children.map((c: any) => this.mapCategory(c)) : []
        };
    }

    getCategories(): Category[] {
        return this.categories;
    }
    
    getAllCategories(): Category[] {
        return this.allCategories;
    }

    getPagination() {
        return this.pagination;
    }

    getAllCategoriesFlat(): Category[] {
        const source = this.allCategories.length > 0 ? this.allCategories : this.categories;

        const flatten = (cats: Category[], prefix = ''): Category[] => {
            let result: Category[] = [];
            cats.forEach(c => {
                const flatC = { ...c, name: prefix + c.name };
                result.push(flatC);
                if (c.children && c.children.length > 0) {
                    result = result.concat(flatten(c.children, prefix + '-- '));
                }
            });
            return result;
        };
        return flatten(source);
    }

    getAllCategoriesFlatWithMeta(): Array<Category & { isParent: boolean; level: number }> {
        const source = this.allCategories.length > 0 ? this.allCategories : this.categories;

        const flatten = (cats: Category[], prefix = '', level = 0): Array<Category & { isParent: boolean; level: number }> => {
            let result: Array<Category & { isParent: boolean; level: number }> = [];
            cats.forEach(c => {
                const isParent = c.children && c.children.length > 0;
                const flatC = { ...c, name: prefix + c.name, isParent: !!isParent, level };
                result.push(flatC);
                if (c.children && c.children.length > 0) {
                    result = result.concat(flatten(c.children, prefix + '-- ', level + 1));
                }
            });
            return result;
        };
        return flatten(source);
    }

    async addCategory(formData: FormData): Promise<{ success: boolean; message?: string }> {
        try {
         
            const response = await fetch(`${API_BASE_URL}/api/category`, {
                method: 'POST',
           
                body: formData
            });

            const result = await response.json();
            if (result.success) {
                await this.initialize(); 
                return { success: true };
            }
            return { success: false, message: result.message || 'Lỗi không xác định' };
        } catch (error: any) {
            console.error("Error adding category:", error);
            return { success: false, message: error.message || 'Lỗi kết nối' };
        }
    }

    async updateCategory(id: string, formData: FormData): Promise<{ success: boolean; message?: string }> {
        try {
            const response = await fetch(`${API_BASE_URL}/api/category/${id}`, {
                method: 'PUT',
        
                body: formData
            });

            const result = await response.json();
            if (result.success) {
                await this.initialize();
                return { success: true };
            }
            return { success: false, message: result.message || 'Lỗi không xác định' };
        } catch (error: any) {
            console.error("Error updating category:", error);
            return { success: false, message: error.message || 'Lỗi kết nối' };
        }
    }

    async deleteCategory(id: string): Promise<boolean> {
        try {
            const response = await fetch(`${API_BASE_URL}/api/category/${id}`, {
                method: 'DELETE'
                // No headers needed
            });

            const result = await response.json();
            if (result.success) {
                this.categories = this.categories.filter(c => String(c.id) !== String(id));
                return true;
            }
            return false;
        } catch (error) {
            console.error("Error deleting category:", error);
            return false;
        }
    }

    private getFallbackCategories(): Category[] {
        return [
            {
                id: 'ao-nam', name: 'ÁO NAM', slug: 'ao-nam', children: [
                    { id: '1', name: 'ÁO THUN', slug: 'ao-thun', parentId: 'ao-nam' },
                    { id: '2', name: 'ÁO POLO', slug: 'ao-polo', parentId: 'ao-nam' },
                    { id: '4', name: 'ÁO KHOÁC', slug: 'ao-khoac', parentId: 'ao-nam' },
                    { id: '5', name: 'ÁO SƠ MI', slug: 'ao-so-mi', parentId: 'ao-nam' }
                ]
            },
            {
                id: 'quan-nam', name: 'QUẦN NAM', slug: 'quan-nam', children: [
                    { id: '3', name: 'QUẦN DÀI', slug: 'quan-dai', parentId: 'quan-nam' },
                    { id: '6', name: 'QUẦN SHORT', slug: 'quan-short', parentId: 'quan-nam' },
                    { id: '7', name: 'QUẦN JEAN', slug: 'quan-jean', parentId: 'quan-nam' }
                ]
            },
            {
                id: 'phu-kien', name: 'PHỤ KIỆN', slug: 'phu-kien', children: [
                    { id: '8', name: 'VỚ', slug: 'vo', parentId: 'phu-kien' },
                    { id: '9', name: 'NÓN', slug: 'non', parentId: 'phu-kien' },
                    { id: '10', name: 'THẮT LƯNG', slug: 'that-lung', parentId: 'phu-kien' }
                ]
            },
            {
                id: 'collection', name: 'COLLECTION', slug: 'collection', children: [
                    { id: '11', name: 'SPRING 2024', slug: 'spring-2024', parentId: 'collection' },
                    { id: '12', name: 'SUMMER VIBES', slug: 'summer-vibes', parentId: 'collection' }
                ]
            }
        ];
    }
}
