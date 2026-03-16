import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    },
    productName: String,
    variant: {
        color: String,
        image: String
    },
    size: String,
    sku: String,
    quantity: {
        type: Number,
        required: true,
        min: 1
    },
    price: Number,
    salePrice: {
        type: Number,
        default: 0
    }
}, { _id: false });

const shippingAddressSchema = new mongoose.Schema({
    recipientName: String,
    phone: String,
    address: String
}, { _id: false });

const orderSchema = new mongoose.Schema({
    orderNumber: {
        type: String,
        unique: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: false
    },
    customerInfo: {
        name: String,
        email: String,
        phone: String
    },
    items: [orderItemSchema],
    shippingAddress: shippingAddressSchema,
    shippingMethod: {
        type: String,
        enum: ['standard', 'express'],
        default: 'standard'
    },
    shippingFee: {
        type: Number,
        default: 0
    },
    paymentMethod: {
        type: String,
        enum: ['cod', 'vnpay'],
        required: true
    },
    voucher: {
        ref: "Voucher",
        type: mongoose.Schema.Types.ObjectId,
    },
    discount: {
        type: Number,
        default: 0
    },
    subtotal: Number,
    total: Number,
    orderStatus: {
        type: String,
        enum: ['pending', 'confirmed', 'processing', 'shipping', 'delivered', 'cancelled'],
        default: 'pending'
    },
    note: String
}, {
    timestamps: true
});

const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);
export default Order;