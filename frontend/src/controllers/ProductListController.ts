import { ProductModel } from "../models/ProductModel.js";
import { CategoryModel } from "../models/CategoryModel.js";
import { ProductListView } from "../views/ProductListView.js";

export class ProductListController {
    private model: ProductModel;
    private categoryModel: CategoryModel;
    private view: ProductListView;

    constructor() {
        this.model = new ProductModel();
        this.categoryModel = new CategoryModel();
        this.view = new ProductListView();
    }

    private currentProducts: any[] = [];

    async init(): Promise<void> {
        const urlParams = new URLSearchParams(window.location.search);
        const page = parseInt(urlParams.get('page') || '1');
        const limit = 12; 
        const categorySlug = urlParams.get('category');
        const search = urlParams.get('search');
        const sort = urlParams.get('sort') || 'default';

      await this.categoryModel.fetchAllCategories();
        const categories = this.categoryModel.getAllCategories(); 

        console.log('All categories loaded:', categories.length);

        let categoryId = undefined;
        if (categorySlug) {
            const findCategory = (cats: any[], slug: string): any => {
                for (const cat of cats) {
                    if (cat.slug === slug || cat.id === slug) return cat;
                    if (cat.children && cat.children.length > 0) {
                        const found = findCategory(cat.children, slug);
                        if (found) return found;
                    }
                }
                return null;
            };
            const matched = findCategory(categories, categorySlug);

            console.log('Matched category:', matched);

            if (matched) {
               
                const collectIds = (node: any): string[] => {
                    let ids = [node.id];
                    if (node.children && node.children.length > 0) {
                        node.children.forEach((child: any) => {
                            ids = ids.concat(collectIds(child));
                        });
                    }
                    return ids;
                };
                const allIds = collectIds(matched);
                categoryId = allIds.join(',');
                console.log('Category IDs to filter:', categoryId);
            } else {
                console.warn('Category not found for slug:', categorySlug);
            }
        }

        await this.model.initialize(page, limit, categoryId || undefined, search || undefined, sort);

        console.log('Products loaded:', this.model.getAllProducts().length);

        this.render();
    }

    render(): void {
        const urlParams = new URLSearchParams(window.location.search);
        const categorySlug = urlParams.get('category');
        const searchKeyword = urlParams.get('search');
        const sort = urlParams.get('sort') || 'default';
        let products = this.model.getAllProducts();
        let bannerImage: string | null = './public/img/bannerProduct.png';
        let pageTitle = 'Tất cả sản phẩm';
        let showPromotions = true;

        if (categorySlug) {
            const findCategory = (categories: any[], key: string): any => {
                for (const cat of categories) {
                    if (cat.slug === key || cat.id === key) return cat;
                    if (cat.children) {
                        const found = findCategory(cat.children, key);
                        if (found) return found;
                    }
                }
                return null;
            };
            const matchedCategory = findCategory(this.categoryModel.getAllCategories(), categorySlug);

            if (matchedCategory) {
                pageTitle = matchedCategory.name.toUpperCase();
                if (matchedCategory.image) bannerImage = matchedCategory.image;
            } else {
                pageTitle = categorySlug.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
            }
        } else if (searchKeyword) {
            pageTitle = `Kết quả tìm kiếm: "${searchKeyword}"`;
            bannerImage = null;
            showPromotions = false;
        }

        this.currentProducts = products;
        const categories = this.categoryModel.getAllCategories();
        const pagination = this.model.getPagination();

        const app = document.getElementById('app');
        if (app) {
            app.innerHTML = this.view.render(products, categories, pageTitle, bannerImage, showPromotions, pagination, sort);
            this.view.bindEvents();
            this.view.bindSortEvent(this.handleSort.bind(this));
            const sortSelect = document.getElementById('sort-select') as HTMLSelectElement;
            if (sortSelect) sortSelect.value = sort;
        }
    }

    handleSort(criteria: string): void {
        const urlParams = new URLSearchParams(window.location.search);
        urlParams.set('sort', criteria);
        urlParams.set('page', '1'); 
        window.location.search = urlParams.toString();

    }

    private parsePrice(priceStr: string): number {
        return parseInt(priceStr.replace(/[^0-9]/g, '')) || 0;
    }
}
