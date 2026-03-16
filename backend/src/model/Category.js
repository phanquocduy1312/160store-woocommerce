import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Tên danh mục là bắt buộc'],
        unique: true,
        trim: true
    },
    slug: {
        type: String,
        unique: true,
        lowercase: true
    },
    parentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        default: null
    },
    image: {
        url: { type: String, default: '' },
        public_id: { type: String, default: '' }
    },
}, {
    timestamps: true
    , versionKey: false
});

const Category = mongoose.model('Category', categorySchema);
export default Category;