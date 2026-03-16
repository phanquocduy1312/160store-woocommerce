// Email template chuyên nghiệp cho đơn hàng - Style như Shopee/Lazada/Tiki
export const orderConfirmationTemplate = (order) => {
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

    const getStatusBadge = (status) => {
        const statusMap = {
            'pending': { text: 'Chờ xác nhận', bg: '#FEF3C7', color: '#92400E' },
            'confirmed': { text: 'Đã xác nhận', bg: '#DBEAFE', color: '#1E40AF' },
            'processing': { text: 'Đang xử lý', bg: '#E9D5FF', color: '#6B21A8' },
            'shipping': { text: 'Đang giao', bg: '#CFFAFE', color: '#155E75' },
            'delivered': { text: 'Đã giao', bg: '#D1FAE5', color: '#065F46' },
            'cancelled': { text: 'Đã hủy', bg: '#FEE2E2', color: '#991B1B' }
        };
        const s = statusMap[status] || statusMap['pending'];
        return `<span style="background-color: ${s.bg}; color: ${s.color}; padding: 6px 16px; border-radius: 20px; font-size: 13px; font-weight: 600; display: inline-block;">${s.text}</span>`;
    };

    const getPaymentMethodText = (method) => {
        return method === 'cod' ? 'Thanh toán khi nhận hàng (COD)' : 'Thanh toán VNPay';
    };

    const itemsHtml = order.items.map((item) => {
        const price = item.salePrice > 0 ? item.salePrice : item.price;
        const total = price * item.quantity;
        
        return `
        <tr style="border-bottom: 1px solid #F3F4F6;">
            <td style="padding: 20px 0;">
                <table cellpadding="0" cellspacing="0" style="width: 100%;">
                    <tr>
                        <td style="width: 80px; vertical-align: top;">
                            <img src="${item.variant.image}" alt="${item.productName}" 
                                 style="width: 70px; height: 70px; object-fit: cover; border-radius: 8px; border: 1px solid #E5E7EB;">
                        </td>
                        <td style="padding-left: 15px; vertical-align: top;">
                            <div style="font-size: 15px; font-weight: 600; color: #111827; margin-bottom: 6px; line-height: 1.4;">
                                ${item.productName}
                            </div>
                            <div style="font-size: 13px; color: #6B7280; margin-bottom: 4px;">
                                <span style="display: inline-block; margin-right: 12px;">Màu: <strong>${item.variant.color}</strong></span>
                                <span style="display: inline-block; margin-right: 12px;">Size: <strong>${item.size}</strong></span>
                                <span style="display: inline-block;">x${item.quantity}</span>
                            </div>
                            ${item.sku ? `<div style="font-size: 12px; color: #9CA3AF;">SKU: ${item.sku}</div>` : ''}
                        </td>
                        <td style="text-align: right; vertical-align: top; white-space: nowrap; padding-left: 15px;">
                            <div style="font-size: 16px; font-weight: 700; color: #111827;">
                                ${formatCurrency(total)}
                            </div>
                            ${item.quantity > 1 ? `<div style="font-size: 13px; color: #6B7280; margin-top: 4px;">${formatCurrency(price)} x ${item.quantity}</div>` : ''}
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
        `;
    }).join('');

    return `
<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Đơn hàng #${order.orderNumber}</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #F9FAFB; line-height: 1.6;">
    
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #F9FAFB; padding: 40px 20px;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="background-color: #FFFFFF; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">
                    
                    <!-- Header -->
                    <tr>
                        <td style="background-color: #000000; padding: 30px 40px; text-align: center;">
                            <h1 style="margin: 0; color: #FFFFFF; font-size: 32px; font-weight: 700; letter-spacing: 2px;">
                                160STORE
                            </h1>
                        </td>
                    </tr>

                    <!-- Success Message -->
                    <tr>
                        <td style="padding: 40px 40px 30px 40px; text-align: center; background: linear-gradient(180deg, #F0FDF4 0%, #FFFFFF 100%);">
                            <svg width="64" height="64" viewBox="0 0 64 64" style="margin-bottom: 20px;">
                                <circle cx="32" cy="32" r="32" fill="#10B981"/>
                                <path d="M20 32 L28 40 L44 24" stroke="#FFFFFF" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
                            </svg>
                            <h2 style="margin: 0 0 8px 0; color: #111827; font-size: 24px; font-weight: 700;">
                                Đặt hàng thành công!
                            </h2>
                            <p style="margin: 0; color: #6B7280; font-size: 15px;">
                                Cảm ơn bạn đã mua sắm tại 160Store
                            </p>
                        </td>
                    </tr>

                    <!-- Order Info Card -->
                    <tr>
                        <td style="padding: 0 40px 30px 40px;">
                            <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #F9FAFB; border-radius: 8px; border: 1px solid #E5E7EB;">
                                <tr>
                                    <td style="padding: 20px;">
                                        <table width="100%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td style="padding: 8px 0;">
                                                    <span style="color: #6B7280; font-size: 14px;">Mã đơn hàng</span>
                                                </td>
                                                <td style="padding: 8px 0; text-align: right;">
                                                    <span style="color: #111827; font-size: 14px; font-weight: 700;">#${order.orderNumber}</span>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td style="padding: 8px 0;">
                                                    <span style="color: #6B7280; font-size: 14px;">Ngày đặt hàng</span>
                                                </td>
                                                <td style="padding: 8px 0; text-align: right;">
                                                    <span style="color: #111827; font-size: 14px; font-weight: 600;">${formatDate(order.createdAt)}</span>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td style="padding: 8px 0;">
                                                    <span style="color: #6B7280; font-size: 14px;">Trạng thái</span>
                                                </td>
                                                <td style="padding: 8px 0; text-align: right;">
                                                    ${getStatusBadge(order.orderStatus)}
                                                </td>
                                            </tr>
                                            <tr>
                                                <td style="padding: 8px 0;">
                                                    <span style="color: #6B7280; font-size: 14px;">Thanh toán</span>
                                                </td>
                                                <td style="padding: 8px 0; text-align: right;">
                                                    <span style="color: #111827; font-size: 14px; font-weight: 600;">${getPaymentMethodText(order.paymentMethod)}</span>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    <!-- Shipping Info -->
                    <tr>
                        <td style="padding: 0 40px 30px 40px;">
                            <h3 style="margin: 0 0 16px 0; color: #111827; font-size: 16px; font-weight: 700;">
                                Thông tin giao hàng
                            </h3>
                            <div style="background-color: #FFFFFF; border: 1px solid #E5E7EB; border-radius: 8px; padding: 20px;">
                                <table width="100%" cellpadding="0" cellspacing="0">
                                    <tr>
                                        <td style="padding: 6px 0; color: #6B7280; font-size: 14px; width: 120px;">Người nhận:</td>
                                        <td style="padding: 6px 0; color: #111827; font-size: 14px; font-weight: 600;">${order.shippingAddress.recipientName}</td>
                                    </tr>
                                    <tr>
                                        <td style="padding: 6px 0; color: #6B7280; font-size: 14px;">Số điện thoại:</td>
                                        <td style="padding: 6px 0; color: #111827; font-size: 14px; font-weight: 600;">${order.shippingAddress.phone}</td>
                                    </tr>
                                    <tr>
                                        <td style="padding: 6px 0; color: #6B7280; font-size: 14px; vertical-align: top;">Địa chỉ:</td>
                                        <td style="padding: 6px 0; color: #111827; font-size: 14px; font-weight: 600; line-height: 1.5;">${order.shippingAddress.address}</td>
                                    </tr>
                                </table>
                            </div>
                        </td>
                    </tr>

                    <!-- Order Items -->
                    <tr>
                        <td style="padding: 0 40px 30px 40px;">
                            <h3 style="margin: 0 0 16px 0; color: #111827; font-size: 16px; font-weight: 700;">
                                Chi tiết đơn hàng
                            </h3>
                            <table width="100%" cellpadding="0" cellspacing="0" style="border: 1px solid #E5E7EB; border-radius: 8px; overflow: hidden;">
                                ${itemsHtml}
                            </table>
                        </td>
                    </tr>

                    <!-- Order Summary -->
                    <tr>
                        <td style="padding: 0 40px 40px 40px;">
                            <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #F9FAFB; border-radius: 8px; padding: 20px; border: 1px solid #E5E7EB;">
                                <tr>
                                    <td style="padding: 8px 0; color: #6B7280; font-size: 15px;">Tạm tính</td>
                                    <td style="padding: 8px 0; text-align: right; color: #111827; font-size: 15px; font-weight: 600;">${formatCurrency(order.subtotal)}</td>
                                </tr>
                                <tr>
                                    <td style="padding: 8px 0; color: #6B7280; font-size: 15px;">Phí vận chuyển</td>
                                    <td style="padding: 8px 0; text-align: right; color: #111827; font-size: 15px; font-weight: 600;">
                                        ${order.shippingFee > 0 ? formatCurrency(order.shippingFee) : '<span style="color: #10B981;">Miễn phí</span>'}
                                    </td>
                                </tr>
                                ${order.discount > 0 ? `
                                <tr>
                                    <td style="padding: 8px 0; color: #10B981; font-size: 15px;">Giảm giá</td>
                                    <td style="padding: 8px 0; text-align: right; color: #10B981; font-size: 15px; font-weight: 600;">-${formatCurrency(order.discount)}</td>
                                </tr>
                                ` : ''}
                                <tr style="border-top: 2px solid #E5E7EB;">
                                    <td style="padding: 16px 0 0 0; color: #111827; font-size: 17px; font-weight: 700;">Tổng cộng</td>
                                    <td style="padding: 16px 0 0 0; text-align: right; color: #000000; font-size: 22px; font-weight: 700;">${formatCurrency(order.total)}</td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    ${order.note ? `
                    <tr>
                        <td style="padding: 0 40px 30px 40px;">
                            <div style="background-color: #FEF3C7; border-left: 4px solid #F59E0B; padding: 16px; border-radius: 4px;">
                                <div style="color: #92400E; font-size: 13px; font-weight: 600; margin-bottom: 4px;">Ghi chú đơn hàng:</div>
                                <div style="color: #78350F; font-size: 14px; line-height: 1.5;">${order.note}</div>
                            </div>
                        </td>
                    </tr>
                    ` : ''}

                    <!-- CTA Button -->
                    <tr>
                        <td style="padding: 0 40px 40px 40px; text-align: center;">
                            <a href="${process.env.FRONTEND_URL || 'http://localhost:5501'}?view=order_lookup&orderNumber=${order.orderNumber}" 
                               style="display: inline-block; background-color: #000000; color: #FFFFFF; text-decoration: none; padding: 16px 48px; border-radius: 8px; font-weight: 600; font-size: 15px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                                Tra cứu đơn hàng
                            </a>
                        </td>
                    </tr>

                    <!-- Support -->
                    <tr>
                        <td style="padding: 30px 40px; background-color: #F9FAFB; border-top: 1px solid #E5E7EB;">
                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="text-align: center; padding-bottom: 16px;">
                                        <p style="margin: 0; color: #6B7280; font-size: 14px; font-weight: 600;">
                                            Cần hỗ trợ? Liên hệ với chúng tôi
                                        </p>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="text-align: center;">
                                        <span style="color: #111827; font-size: 14px; font-weight: 600; margin: 0 12px;">📞 1900-xxxx</span>
                                        <span style="color: #D1D5DB;">|</span>
                                        <span style="color: #111827; font-size: 14px; font-weight: 600; margin: 0 12px;">📧 support@160store.com</span>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td style="padding: 30px 40px; background-color: #111827; text-align: center;">
                            <p style="margin: 0 0 8px 0; color: #9CA3AF; font-size: 13px;">
                                © 2026 160STORE. All rights reserved.
                            </p>
                            <p style="margin: 0; color: #6B7280; font-size: 12px;">
                                Email này được gửi tự động, vui lòng không trả lời.
                            </p>
                        </td>
                    </tr>

                </table>
            </td>
        </tr>
    </table>
</body>
</html>
    `;
};

// Email template cập nhật trạng thái - Style chuyên nghiệp
export const orderStatusUpdateTemplate = (order, oldStatus, newStatus) => {
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(amount);
    };

    const getStatusInfo = (status) => {
        const statusMap = {
            'pending': { text: 'Chờ xác nhận', color: '#F59E0B', icon: '⏳', bg: '#FEF3C7' },
            'confirmed': { text: 'Đã xác nhận', color: '#3B82F6', icon: '✓', bg: '#DBEAFE' },
            'processing': { text: 'Đang xử lý', color: '#8B5CF6', icon: '📦', bg: '#E9D5FF' },
            'shipping': { text: 'Đang giao hàng', color: '#06B6D4', icon: '🚚', bg: '#CFFAFE' },
            'delivered': { text: 'Đã giao hàng', color: '#10B981', icon: '✓', bg: '#D1FAE5' },
            'cancelled': { text: 'Đã hủy', color: '#EF4444', icon: '✗', bg: '#FEE2E2' }
        };
        return statusMap[status] || statusMap['pending'];
    };

    const newStatusInfo = getStatusInfo(newStatus);

    return `
<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Cập nhật đơn hàng #${order.orderNumber}</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #F9FAFB;">
    
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #F9FAFB; padding: 40px 20px;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="background-color: #FFFFFF; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">
                    
                    <tr>
                        <td style="background-color: #000000; padding: 30px 40px; text-align: center;">
                            <h1 style="margin: 0; color: #FFFFFF; font-size: 32px; font-weight: 700; letter-spacing: 2px;">160STORE</h1>
                        </td>
                    </tr>

                    <tr>
                        <td style="padding: 40px 40px 30px 40px; text-align: center;">
                            <div style="font-size: 48px; margin-bottom: 20px;">${newStatusInfo.icon}</div>
                            <h2 style="margin: 0 0 10px 0; color: #111827; font-size: 24px; font-weight: 700;">
                                Đơn hàng đã được cập nhật
                            </h2>
                            <p style="margin: 0; color: #6B7280; font-size: 15px;">
                                Mã đơn hàng: <strong>#${order.orderNumber}</strong>
                            </p>
                        </td>
                    </tr>

                    <tr>
                        <td style="padding: 0 40px 40px 40px;">
                            <div style="background-color: ${newStatusInfo.bg}; border: 2px solid ${newStatusInfo.color}; border-radius: 8px; padding: 24px; text-align: center;">
                                <p style="margin: 0 0 8px 0; color: #6B7280; font-size: 14px;">Trạng thái mới</p>
                                <p style="margin: 0; color: ${newStatusInfo.color}; font-size: 22px; font-weight: 700;">
                                    ${newStatusInfo.text}
                                </p>
                            </div>
                        </td>
                    </tr>

                    <tr>
                        <td style="padding: 0 40px 40px 40px; text-align: center;">
                            <a href="${process.env.FRONTEND_URL || 'http://localhost:5501'}?view=order_lookup&orderNumber=${order.orderNumber}" 
                               style="display: inline-block; background-color: #000000; color: #FFFFFF; text-decoration: none; padding: 16px 48px; border-radius: 8px; font-weight: 600; font-size: 15px;">
                                Xem chi tiết đơn hàng
                            </a>
                        </td>
                    </tr>

                    <tr>
                        <td style="padding: 30px 40px; background-color: #111827; text-align: center;">
                            <p style="margin: 0; color: #9CA3AF; font-size: 13px;">© 2026 160STORE. All rights reserved.</p>
                        </td>
                    </tr>

                </table>
            </td>
        </tr>
    </table>
</body>
</html>
    `;
};
