import mongoose from 'mongoose';

const voucherSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Tên voucher là bắt buộc'],
        trim: true
    },
    code: {
        type: String,
        required: [true, 'Mã voucher là bắt buộc'],
        unique: true,
        uppercase: true
    },
    discountValue: {
        type: Number,
        required: true
    },
    discountType: {
        type: String,
        enum: ['fixed', 'percent'], 
        default: 'fixed'
    },
    minPrice: {
        type: Number,
        required: true
    },
    maxDiscount: {
        type: Number,
        default: 0 // 0 means no limit on discount amount
    },
    image: {
        url: { type: String, default: '' },
        public_id: { type: String, default: '' }
    },
}, { timestamps: true });
const Voucher = mongoose.model('Voucher', voucherSchema);
export default Voucher;