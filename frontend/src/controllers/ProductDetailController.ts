import { ProductModel } from "../models/ProductModel.js";
import { CategoryModel } from "../models/CategoryModel.js";
import { VoucherModel } from "../models/VoucherModel.js";
import { ReviewModel } from "../models/ReviewModel.js";
import { ProductDetailView } from "../views/ProductDetailView.js";

export class ProductDetailController {
    private model: ProductModel;
    private categoryModel: CategoryModel;
    private voucherModel: VoucherModel;
    private reviewModel: ReviewModel;
    private view: ProductDetailView;

    constructor() {
        this.model = new ProductModel();
        this.categoryModel = new CategoryModel();
        this.voucherModel = new VoucherModel();
        this.reviewModel = new ReviewModel();
        this.view = new ProductDetailView();
    }

    async init(): Promise<void> {
        const urlParams = new URLSearchParams(window.location.search);
        const id = urlParams.get('id');

        const [categories, _] = await Promise.all([
            this.categoryModel.fetchAllCategories().then(() => this.categoryModel.getCategories()),
            this.voucherModel.initialize() 
        ]);

        if (id) {
            const product = await this.model.getProductById(id);
            if (product) {
                const categoryStr = typeof product.category === 'string' ? product.category : product.category?.name || '';
                let relatedProducts = categoryStr
                    ? await this.model.getProductsByCategory(categoryStr)
                    : [];
                relatedProducts = relatedProducts.filter(p => String(p.id) !== String(id));
                if (relatedProducts.length === 0) {
                    relatedProducts = await this.model.getNewArrivals();
                    relatedProducts = relatedProducts.filter(p => String(p.id) !== String(id));
                }

                const vouchers = this.voucherModel.getVouchers();
                const reviewsData = await this.reviewModel.getProductReviews(id);
                const reviews = reviewsData.data || [];
                const reviewStats = reviewsData.stats;

                this.render(product, relatedProducts, categories, vouchers, reviews, reviewStats);
            } else {
                console.error("Product not found");
                document.getElementById('app')!.innerHTML = '<h1 class="text-center mt-20 text-2xl">Sản phẩm không tồn tại</h1>';
            }
        } else {
            console.warn("No product ID provided in URL");
        }
    }

    render(product: any, relatedProducts: any[] = [], categories: any[] = [], vouchers: any[] = [], reviews: any[] = [], reviewStats?: any): void {
        const app = document.getElementById('app');
        if (app) {
            app.innerHTML = this.view.render(product, relatedProducts, categories, vouchers, reviews, reviewStats);
            this.view.bindEvents(product, this.reviewModel);
        }
    }
}
