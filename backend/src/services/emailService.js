import { transporter } from '../config/email.js';
import { orderConfirmationTemplate, orderStatusUpdateTemplate } from '../utils/emailTemplates.js';

// Gửi email xác nhận đơn hàng
export const sendOrderConfirmationEmail = async (order) => {
    try {
        const customerEmail = order.customerInfo?.email;
        
        if (!customerEmail) {
            console.warn('⚠️ No customer email provided for order:', order.orderNumber);
            return { success: false, message: 'No email address' };
        }

        // Tạo text version cho email
        const textVersion = generateOrderConfirmationText(order);

        const mailOptions = {
            from: {
                name: '160STORE',
                address: process.env.EMAIL_USER
            },
            to: customerEmail,
            subject: `✓ Xác nhận đơn hàng #${order.orderNumber} - 160STORE`,
            html: orderConfirmationTemplate(order),
            text: textVersion // Thêm text version
        };

        const info = await transporter.sendMail(mailOptions);
        
        console.log('✅ Order confirmation email sent:', info.messageId);
        console.log('   To:', customerEmail);
        console.log('   Order:', order.orderNumber);
        
        return {
            success: true,
            messageId: info.messageId
        };

    } catch (error) {
        console.error('❌ Error sending order confirmation email:', error);
        return {
            success: false,
            error: error.message
        };
    }
};

// Gửi email cập nhật trạng thái đơn hàng
export const sendOrderStatusUpdateEmail = async (order, oldStatus, newStatus) => {
    try {
        const customerEmail = order.customerInfo?.email;
        
        if (!customerEmail) {
            console.warn('⚠️ No customer email provided for order:', order.orderNumber);
            return { success: false, message: 'No email address' };
        }

        const statusTextMap = {
            'pending': 'Chờ xác nhận',
            'confirmed': 'Đã xác nhận',
            'processing': 'Đang xử lý',
            'shipping': 'Đang giao hàng',
            'delivered': 'Đã giao hàng',
            'cancelled': 'Đã hủy'
        };

        // Tạo text version
        const textVersion = generateOrderStatusUpdateText(order, oldStatus, newStatus, statusTextMap);

        const mailOptions = {
            from: {
                name: '160STORE',
                address: process.env.EMAIL_USER
            },
            to: customerEmail,
            subject: `📦 Đơn hàng #${order.orderNumber} - ${statusTextMap[newStatus]} - 160STORE`,
            html: orderStatusUpdateTemplate(order, oldStatus, newStatus),
            text: textVersion
        };

        const info = await transporter.sendMail(mailOptions);
        
        console.log('✅ Order status update email sent:', info.messageId);
        console.log('   To:', customerEmail);
        console.log('   Order:', order.orderNumber);
        console.log('   Status:', `${oldStatus} → ${newStatus}`);
        
        return {
            success: true,
            messageId: info.messageId
        };

    } catch (error) {
        console.error('❌ Error sending order status update email:', error);
        return {
            success: false,
            error: error.message
        };
    }
};

// Helper function: Generate text version for order confirmation
const generateOrderConfirmationText = (order) => {
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(amount);
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleString('vi-VN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusText = (status) => {
        const statusMap = {
            'pending': 'Chờ xác nhận',
            'confirmed': 'Đã xác nhận',
            'processing': 'Đang xử lý',
            'shipping': 'Đang giao hàng',
            'delivered': 'Đã giao hàng',
            'cancelled': 'Đã hủy'
        };
        return statusMap[status] || status;
    };

    const getPaymentMethodText = (method) => {
        return method === 'cod' ? 'Thanh toán khi nhận hàng (COD)' : 'VNPay';
    };

    let text = `
╔════════════════════════════════════════════════════════════════╗
║                         160STORE                               ║
║              XÁC NHẬN ĐÃ NHẬN ĐƠN HÀNG                        ║
╚════════════════════════════════════════════════════════════════╝

Cảm ơn bạn đã đặt hàng tại 160STORE!
Đơn hàng của bạn đã được tiếp nhận và đang được xử lý.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📋 THÔNG TIN ĐƠN HÀNG
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Mã đơn hàng:    #${order.orderNumber}
Ngày đặt:       ${formatDate(order.createdAt)}
Trạng thái:     ${getStatusText(order.orderStatus)}
Thanh toán:     ${getPaymentMethodText(order.paymentMethod)}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
👤 THÔNG TIN NGƯỜI NHẬN
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Họ tên:         ${order.shippingAddress.recipientName}
Số điện thoại:  ${order.shippingAddress.phone}
Địa chỉ:        ${order.shippingAddress.address}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📦 CHI TIẾT SẢN PHẨM
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`;

    order.items.forEach((item, index) => {
        const price = item.salePrice > 0 ? item.salePrice : item.price;
        const total = price * item.quantity;
        
        text += `
${index + 1}. ${item.productName}
   Màu sắc: ${item.variant.color} | Size: ${item.size} | SL: ${item.quantity}
   ${item.sku ? `SKU: ${item.sku}` : ''}
   Đơn giá: ${formatCurrency(price)}
   Thành tiền: ${formatCurrency(total)}
`;
    });

    text += `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
💰 TỔNG KẾT ĐƠN HÀNG
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Tạm tính:           ${formatCurrency(order.subtotal)}
Phí vận chuyển:     ${order.shippingFee > 0 ? formatCurrency(order.shippingFee) : 'Miễn phí'}`;

    if (order.discount > 0) {
        text += `
Giảm giá:           -${formatCurrency(order.discount)}`;
    }

    text += `
────────────────────────────────────────────────────────────────
TỔNG CỘNG:          ${formatCurrency(order.total)}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`;

    if (order.note) {
        text += `
📝 GHI CHÚ: ${order.note}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`;
    }

    text += `
🔗 TRA CỨU ĐƠN HÀNG
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Bạn có thể tra cứu tình trạng đơn hàng tại:
${process.env.FRONTEND_URL || 'http://localhost:5501'}?view=order_lookup&orderNumber=${order.orderNumber}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📞 HỖ TRỢ KHÁCH HÀNG
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Hotline:    1900-xxxx (8:00 - 22:00)
Email:      support@160store.com
Website:    www.160store.com

Cảm ơn bạn đã tin tưởng và mua sắm tại 160STORE!
Chúng tôi sẽ liên hệ với bạn sớm nhất để xác nhận đơn hàng.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
© 2026 160STORE. All rights reserved.
Email này được gửi tự động, vui lòng không trả lời.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`;

    return text;
};

// Helper function: Generate text version for status update
const generateOrderStatusUpdateText = (order, oldStatus, newStatus, statusTextMap) => {
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(amount);
    };

    return `
╔════════════════════════════════════════════════════════════════╗
║                         160STORE                               ║
║              CẬP NHẬT TRẠNG THÁI ĐƠN HÀNG                     ║
╚════════════════════════════════════════════════════════════════╝

Đơn hàng của bạn đã được cập nhật!

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📋 THÔNG TIN CẬP NHẬT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Mã đơn hàng:        #${order.orderNumber}
Trạng thái cũ:      ${statusTextMap[oldStatus]}
Trạng thái mới:     ${statusTextMap[newStatus]}
Tổng tiền:          ${formatCurrency(order.total)}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🔗 XEM CHI TIẾT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Xem chi tiết đơn hàng tại:
${process.env.FRONTEND_URL || 'http://localhost:5501'}?view=order_lookup&orderNumber=${order.orderNumber}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📞 HỖ TRỢ KHÁCH HÀNG
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Hotline:    1900-xxxx (8:00 - 22:00)
Email:      support@160store.com

Cảm ơn bạn đã tin tưởng 160STORE!

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
© 2026 160STORE. All rights reserved.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`;
};
