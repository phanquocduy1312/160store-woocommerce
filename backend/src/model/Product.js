import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        trim: true,
        required: [true, 'Tên sản phẩm là bắt buộc'],
        unique: true
    },
    description: {
        type: String,
        required: [true, 'Mô tả sản phẩm là bắt buộc']
    },
    price: {
        type: Number,
        required: [true, 'Giá sản phẩm là bắt buộc'],
        min: [0, 'Giá không thể âm']
    },
    salePrice: {
        type: Number,
        default: 0,
        validate: {
            validator: function (value) {
                return value <= this.price;
            },
            message: 'Giá khuyến mãi không được lớn hơn giá gốc'
        }
    },
    category: {
        type: mongoose.Schema.Types.ObjectId,
        required: [true, 'Danh mục là bắt buộc'],
        ref: 'Category'
    },
    badge: [{
        type: String,
        enum: ['Hàng mới', 'Sale', 'Airflex'],
        trim: true
    }],
    sold: {
        type: Number,
        default: 0
    },
    imageSizeGuide: {
        url: { type: String },
        public_id: { type: String }

    },
    variants: [
        {
            color: { type: String, required: true },
            isMain: { type: Boolean, default: false },
            image: {
                url: { type: String },
                public_id: { type: String }
            },
            gallery: [{
                url: { type: String },
                public_id: { type: String }
            }],
            sizes: [
                {
                    size: { type: String, required: true },
                    sku: { type: String },
                    stock: { type: Number, default: 0, min: 0 }
                }
            ]
        }
    ]
}, {
    timestamps: true
    , toJSON: { virtuals: true },
    toObject: { virtuals: true }
});
productSchema.virtual('totalStock').get(function () {
    if (!this.variants) return 0;
    return this.variants.reduce((acc, variant) => {
        const variantStock = variant.sizes.reduce((sum, s) => sum + s.stock, 0);
        return acc + variantStock;
    }, 0);
});
productSchema.pre('save', function () {
    const product = this;


    const nameSlug = product.name
        .toUpperCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/\s+/g, '-');

    product.variants.forEach(variant => {
        const colorCode = variant.color.toUpperCase().replace(/\s+/g, '');


        variant.sizes.forEach(s => {

            if (!s.sku || s.sku === '') {
                s.sku = `${nameSlug}-${colorCode}-${s.size.toUpperCase()}`;
            }
        });
    });


});
productSchema.index({ category: 1 });
productSchema.index({ createdAt: 1 });
productSchema.index({ name: 'text' });
const Product = mongoose.models.Product || mongoose.model('Product', productSchema);
export default Product;