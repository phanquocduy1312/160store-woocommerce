import Order from '../model/order.js'; // Capital O matched file name
import Product from '../model/Product.js';
import Voucher from '../model/Voucher.js';
import User from '../model/User.js';
import { createNotification } from './notificationController.js';
import { sendOrderConfirmationEmail, sendOrderStatusUpdateEmail } from '../services/emailService.js';


export const lookupOrderByNumber = async (req, res) => {

    try {
        const { orderNumber } = req.params;

        const order = await Order.findOne({ orderNumber })
            .populate('items.product', 'name');


        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy đơn hàng'
            });
        }

        res.status(200).json({
            success: true,
            data: order
        });

    } catch (error) {
        console.error("Lookup Error:", error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server',
            error: error.message
        });
    }
};


export const createOrder = async (req, res) => {
    try {
        const {
            items,
            shippingAddress,
            shippingMethod,
            paymentMethod,
            voucherId,
            note
        } = req.body;


        if (!items || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Giỏ hàng trống'
            });
        }

        const validatedItems = [];
        for (let item of items) {
            const product = await Product.findById(item.product);

            if (!product) {
                return res.status(404).json({
                    success: false,
                    message: `Không tìm thấy sản phẩm ${item.productName || ''}`
                });
            }

            console.log('Checking product:', product.name);
            console.log('Item variant color:', item.variant?.color);
            console.log('Item size:', item.size);
            console.log('Product variants:', product.variants.map(v => ({ color: v.color, sizes: v.sizes.map(s => ({ size: s.size, stock: s.stock })) })));

            // If color is empty, use first variant
            let colorToFind = item.variant?.color;
            if (!colorToFind && product.variants.length > 0) {
                colorToFind = product.variants[0].color;
                console.log('Color empty, using first variant:', colorToFind);
            }

            const variant = product.variants.find(v => v.color === colorToFind);
            if (!variant) {
                return res.status(400).json({
                    success: false,
                    message: `Không tìm thấy màu ${colorToFind} cho sản phẩm ${product.name}`
                });
            }

            console.log('Found variant:', { color: variant.color, sizes: variant.sizes });

            const size = variant.sizes.find(s => s.size === item.size);
            if (!size) {
                return res.status(400).json({
                    success: false,
                    message: `Không tìm thấy size ${item.size} cho sản phẩm ${product.name}`
                });
            }

            console.log('Found size:', { size: size.size, stock: size.stock, requested: item.quantity });

            if (size.stock < item.quantity) {
                return res.status(400).json({
                    success: false,
                    message: `Sản phẩm ${product.name} (${colorToFind} - ${item.size}) chỉ còn ${size.stock} sản phẩm`
                });
            }

            validatedItems.push({
                product: product._id,
                productName: product.name,
                variant: {
                    color: colorToFind,
                    image: variant.image.url
                },
                size: item.size,
                sku: size.sku,
                quantity: item.quantity,
                price: product.price,
                salePrice: product.salePrice || 0
            });
        }


        let subtotal = 0;
        validatedItems.forEach(item => {
            const price = item.salePrice > 0 ? item.salePrice : item.price;
            subtotal += price * item.quantity;
        });


        let discount = 0;
        let voucherData = null;

        if (voucherId) {
            const voucher = await Voucher.findById(voucherId);

            if (!voucher) {
                return res.status(404).json({
                    success: false,
                    message: 'Không tìm thấy voucher'
                });
            }

            if (subtotal < voucher.minPrice) {
                return res.status(400).json({
                    success: false,
                    message: `Đơn hàng phải từ ${voucher.minPrice.toLocaleString('vi-VN')}đ để áp dụng voucher này`
                });
            }

            if (voucher.maxPrice > 0 && subtotal > voucher.maxPrice) {
                return res.status(400).json({
                    success: false,
                    message: `Voucher chỉ áp dụng cho đơn hàng tối đa ${voucher.maxPrice.toLocaleString('vi-VN')}đ`
                });
            }

            if (voucher.discountType === 'percent') {
                discount = Math.round(subtotal * (voucher.discountValue / 100));
            } else {
                discount = voucher.discountValue;
            }

            voucherData = voucher._id;
        }


        const shippingFee = shippingMethod === 'express' ? 35000 : 0;

        const total = subtotal + shippingFee - discount;

        const orderNumber = `ORD${Date.now()}`;

        let userInfo = {
            name: shippingAddress.recipientName,
            email: req.body.customerEmail || '', // Nhận email từ frontend
            phone: shippingAddress.phone
        };

        let userId = null;

        const finalUserId = req.userId || req.body.userId;

        if (finalUserId) {
            const User = (await import('../model/User.js')).default;
            try {
                const user = await User.findById(finalUserId);
                if (user) {
                    userInfo = {
                        name: user.name,
                        email: user.email || req.body.customerEmail || '', // Ưu tiên email từ user, fallback sang email từ form
                        phone: user.phone
                    };
                    userId = finalUserId;
                }
            } catch (err) {
                console.warn("Invalid userId provided, treating as guest order:", finalUserId);

            }
        }

        // Tạo đơn hàng
        const newOrder = new Order({
            orderNumber,
            user: userId,
            customerInfo: userInfo,
            items: validatedItems,
            shippingAddress,
            shippingMethod: shippingMethod || 'standard',
            shippingFee,
            paymentMethod,
            voucher: voucherData,
            discount,
            subtotal,
            total,
            note: note || ''
        });

        const savedOrder = await newOrder.save();


        for (let item of validatedItems) {
            const product = await Product.findById(item.product);
            const variant = product.variants.find(v => v.color === item.variant.color);
            const size = variant.sizes.find(s => s.size === item.size);

            size.stock -= item.quantity;
            product.sold += item.quantity;

            await product.save();
        }
        try {
            await createNotification({
                type: 'order',
                title: 'Đơn hàng mới',
                message: `Đơn hàng #${orderNumber} vừa được đặt bởi ${userInfo.name}`,
                referenceId: savedOrder._id,
                referenceModel: 'Order'
            });
        } catch (notifError) {
            console.error('Notification Error:', notifError);
        }

        // Gửi email xác nhận đơn hàng
        try {
            await sendOrderConfirmationEmail(savedOrder);
        } catch (emailError) {
            console.error('Email Error:', emailError);
            // Không throw error, vẫn trả về success vì đơn hàng đã được tạo
        }

        res.status(201).json({
            success: true,
            message: 'Đặt hàng thành công',
            data: savedOrder
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Lỗi server khi tạo đơn hàng',
            error: error.message
        });
    }
};

export const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.userId })
            .populate('items.product', 'name')
            .populate('voucher', 'code discountValue discountType')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: orders.length,
            data: orders
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Lỗi server',
            error: error.message
        });
    }
};

export const getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate('items.product', 'name')
            .populate('voucher', 'code discountValue discountType')
            .populate('user', 'name email phone');

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy đơn hàng'
            });
        }

        if (order.user._id.toString() !== req.userId && req.userRole !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Bạn không có quyền xem đơn hàng này'
            });
        }

        res.status(200).json({
            success: true,
            data: order
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Lỗi server',
            error: error.message
        });
    }

};



export const getAllOrders = async (req, res) => {
    try {
        const { status, page = 1, limit = 20 } = req.query;
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);

        const query = {};
        if (status) {
            query.orderStatus = status;
        }

        const orders = await Order.find(query)
            .populate('items.product', 'name')
            .populate('voucher', 'code')
            .populate('user', 'name email phone')
            .sort({ createdAt: -1 })
            .limit(limitNum * 1)
            .skip((pageNum - 1) * limitNum);

        const count = await Order.countDocuments(query);

        res.status(200).json({
            success: true,
            count,
            totalPages: Math.ceil(count / limitNum),
            currentPage: pageNum,
            data: orders
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Lỗi server',
            error: error.message
        });
    }
};


export const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body; // New status requested

        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy đơn hàng'
            });
        }

        const currentStatus = order.orderStatus;


        const allowedTransitions = {
            'pending': ['confirmed', 'cancelled'],
            'confirmed': ['processing', 'cancelled'],
            'processing': ['shipping', 'cancelled'],
            'shipping': ['delivered'],
            'delivered': [],
            'cancelled': []
        };

        const validNextStatuses = allowedTransitions[currentStatus] || [];

        if (!validNextStatuses.includes(status)) {
            let errorMsg = `Không thể chuyển trạng thái từ '${currentStatus}' sang '${status}'.`;
            if (currentStatus === 'delivered' || currentStatus === 'cancelled') {
                errorMsg = `Đơn hàng đã '${currentStatus}', không thể thay đổi trạng thái.`;
            } else if (status === 'cancelled' && currentStatus === 'shipping') {
                errorMsg = `Đơn hàng đang giao, không thể hủy.`;
            }
            return res.status(400).json({
                success: false,
                message: errorMsg
            });
        }


        if (status === 'cancelled') {



            for (let item of order.items) {
                const product = await Product.findById(item.product);
                if (product) {
                    const variant = product.variants.find(v => v.color === item.variant.color);
                    if (variant) {
                        const size = variant.sizes.find(s => s.size === item.size);
                        if (size) {
                            size.stock += item.quantity;
                            product.sold -= item.quantity;
                            await product.save();
                        }
                    }
                }
            }
        }

        const oldStatus = order.orderStatus;
        order.orderStatus = status;
        await order.save();

        // Gửi email thông báo cập nhật trạng thái
        try {
            await sendOrderStatusUpdateEmail(order, oldStatus, status);
        } catch (emailError) {
            console.error('Email Error:', emailError);
            // Không throw error, vẫn trả về success
        }

        res.status(200).json({
            success: true,
            message: 'Cập nhật trạng thái đơn hàng thành công',
            data: order
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Lỗi server',
            error: error.message
        });
    }
};

// Cancel order
export const cancelOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy đơn hàng'
            });
        }

        // Kiểm tra quyền hủy
        // Nếu không có user (guest), chỉ admin mới được hủy (vì req.userId sẽ không khớp null)
        const isOwner = order.user && order.user.toString() === req.userId;
        const isAdmin = req.userRole === 'admin';

        if (!isOwner && !isAdmin) {
            return res.status(403).json({
                success: false,
                message: 'Bạn không có quyền hủy đơn hàng này'
            });
        }

        // Chỉ cho phép hủy khi đơn hàng đang pending, confirmed hoặc processing (chưa giao)
        if (!['pending', 'confirmed', 'processing'].includes(order.orderStatus)) {
            return res.status(400).json({
                success: false,
                message: 'Không thể hủy đơn hàng ở trạng thái này'
            });
        }

        // Hoàn lại stock
        for (let item of order.items) {
            const product = await Product.findById(item.product);
            if (product) {
                const variant = product.variants.find(v => v.color === item.variant.color);
                if (variant) {
                    const size = variant.sizes.find(s => s.size === item.size);
                    if (size) {
                        size.stock += item.quantity;
                        product.sold -= item.quantity;
                        await product.save();
                    }
                }
            }
        }

        order.orderStatus = 'cancelled';
        await order.save();

        res.status(200).json({
            success: true,
            message: 'Hủy đơn hàng thành công',
            data: order
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Lỗi server',
            error: error.message
        });
    }
};

// Get order statistics (Admin only)
export const getOrderStatistics = async (req, res) => {
    try {
        const totalOrders = await Order.countDocuments();
        const pendingOrders = await Order.countDocuments({ orderStatus: 'pending' });
        const confirmedOrders = await Order.countDocuments({ orderStatus: 'confirmed' });
        const processingOrders = await Order.countDocuments({ orderStatus: 'processing' });
        const shippingOrders = await Order.countDocuments({ orderStatus: 'shipping' });
        const deliveredOrders = await Order.countDocuments({ orderStatus: 'delivered' });
        const cancelledOrders = await Order.countDocuments({ orderStatus: 'cancelled' });

        // Tính tổng doanh thu (chỉ đơn đã giao)
        const revenueResult = await Order.aggregate([
            { $match: { orderStatus: 'delivered' } },
            { $group: { _id: null, total: { $sum: '$total' } } }
        ]);

        const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

        res.status(200).json({
            success: true,
            data: {
                totalOrders,
                pending: pendingOrders,
                confirmed: confirmedOrders,
                processing: processingOrders,
                shipping: shippingOrders,
                delivered: deliveredOrders,
                cancelled: cancelledOrders,
                totalRevenue
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Lỗi server',
            error: error.message
        });
    }
};


export const getDashboardStats = async (req, res) => {
    try {
        // 1. Summary Cards & Growth
        const now = new Date();
        const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

        // A. Revenue
        const revenueResult = await Order.aggregate([
            { $match: { orderStatus: 'delivered' } },
            { $group: { _id: null, total: { $sum: '$total' } } }
        ]);
        const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

        // Revenue Growth
        const revThisMonthRes = await Order.aggregate([
            { $match: { orderStatus: 'delivered', createdAt: { $gte: thisMonthStart } } },
            { $group: { _id: null, total: { $sum: '$total' } } }
        ]);
        const revThisMonth = revThisMonthRes.length ? revThisMonthRes[0].total : 0;

        const revLastMonthRes = await Order.aggregate([
            { $match: { orderStatus: 'delivered', createdAt: { $gte: lastMonthStart, $lte: lastMonthEnd } } },
            { $group: { _id: null, total: { $sum: '$total' } } }
        ]);
        const revLastMonth = revLastMonthRes.length ? revLastMonthRes[0].total : 0;
        const revenueGrowth = revLastMonth === 0 ? (revThisMonth > 0 ? 100 : 0) : Math.round(((revThisMonth - revLastMonth) / revLastMonth) * 100);


        // B. Total Orders
        const totalOrders = await Order.countDocuments();

        // Order Growth
        const ordersThisMonth = await Order.countDocuments({ createdAt: { $gte: thisMonthStart } });
        const ordersLastMonth = await Order.countDocuments({ createdAt: { $gte: lastMonthStart, $lte: lastMonthEnd } });
        const orderGrowth = ordersLastMonth === 0 ? (ordersThisMonth > 0 ? 100 : 0) : Math.round(((ordersThisMonth - ordersLastMonth) / ordersLastMonth) * 100);

        // C. Customers
        let totalCustomers = 0;
        let customerGrowth = 0;
        try {
            const User = (await import('../model/User.js')).default;
            totalCustomers = await User.countDocuments({ role: 'user' }); // Count all users

            const newCustThisMonth = await User.countDocuments({ role: 'user', createdAt: { $gte: thisMonthStart } });
            const newCustLastMonth = await User.countDocuments({ role: 'user', createdAt: { $gte: lastMonthStart, $lte: lastMonthEnd } });
            customerGrowth = newCustLastMonth === 0 ? (newCustThisMonth > 0 ? 100 : 0) : Math.round(((newCustThisMonth - newCustLastMonth) / newCustLastMonth) * 100);
        } catch (err) {
            console.warn("User stats error:", err);
            totalCustomers = 0;
        }

        // D. Products
        const totalProducts = await Product.countDocuments();


        // 2. Revenue Chart (Current Year Monthly)
        const currentYear = new Date().getFullYear();
        const startOfYear = new Date(currentYear, 0, 1);
        const endOfYear = new Date(currentYear, 11, 31, 23, 59, 59);

        const monthlyRevenue = await Order.aggregate([
            {
                $match: {
                    orderStatus: 'delivered',
                    createdAt: { $gte: startOfYear, $lte: endOfYear }
                }
            },
            {
                $group: {
                    _id: { $month: "$createdAt" },
                    total: { $sum: "$total" }
                }
            },
            { $sort: { "_id": 1 } }
        ]);

        const chartData = Array(12).fill(0);
        monthlyRevenue.forEach(item => {
            chartData[item._id - 1] = item.total;
        });


        // 3. Category Distribution (Based on Sold Count)
        // Note: Needs 'categories' collection to exist and hold valid references
        const categoryStats = await Product.aggregate([
            { $group: { _id: "$category", totalSold: { $sum: "$sold" } } },
            { $sort: { totalSold: -1 } },
            { $limit: 6 }, // Top 6 categories
            {
                $lookup: {
                    from: "categories", // Collection name in MongoDB (usually plural)
                    localField: "_id",
                    foreignField: "_id",
                    as: "catInfo"
                }
            },
            { $unwind: { path: "$catInfo", preserveNullAndEmptyArrays: true } },
            {
                $project: {
                    name: { $ifNull: ["$catInfo.name", "Uncategorized"] },
                    total: "$totalSold"
                }
            }
        ]);

        const categoryChart = {
            labels: categoryStats.map(c => c.name),
            data: categoryStats.map(c => c.total)
        };


        // 4. Recent Orders
        const recentOrders = await Order.find({})
            .select('orderNumber createdAt total orderStatus customerInfo user')
            .sort({ createdAt: -1 })
            .limit(5);

        // 5. Top Selling Products
        console.log("Step 7: Fetching Top Products...");
        const topProductsDocs = await Product.find({})
            .sort({ sold: -1 })
            .limit(5)
            .select('name variants sold price');

        const topProducts = topProductsDocs.map(p => {
            const mainVariant = p.variants.find(v => v.isMain) || p.variants[0];
            return {
                name: p.name,
                price: p.price,
                sold: p.sold,
                image: mainVariant?.image?.url || 'placeholder.jpg'
            };
        });

        res.status(200).json({
            success: true,
            data: {
                summary: {
                    totalRevenue,
                    revenueGrowth,
                    totalOrders,
                    orderGrowth,
                    totalCustomers,
                    customerGrowth,
                    totalProducts
                },
                revenueChart: chartData,
                categoryChart,
                recentOrders,
                topProducts
            }
        });

    } catch (error) {
        console.error("Dashboard Stats Error:", error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server lấy thống kê dashboard',
            error: error.message
        });
    }
};
export const getRevenueChartData = async (req, res) => {
    try {
        const { period } = req.query; // day, week, month, year
        const now = new Date();
        let matchStage = { orderStatus: 'delivered' };
        let groupBy = {};
        let sortBy = { "_id": 1 };
        let labels = [];

        // Helper to get start/end dates
        const getStartOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
        const getStartOfMonth = (d) => new Date(d.getFullYear(), d.getMonth(), 1);
        const getStartOfYear = (d) => new Date(d.getFullYear(), 0, 1);
        const getStartOfWeek = (d) => {
            const date = new Date(d);
            const day = date.getDay(); // 0 (Sun) to 6 (Sat)
            const diff = date.getDate() - day + (day === 0 ? -6 : 1); // Adjust to Monday
            return new Date(date.setDate(diff));
        };

        if (period === 'day') {
            const startOfDay = getStartOfDay(now);
            matchStage.createdAt = { $gte: startOfDay, $lte: now };
            groupBy = { _id: { $hour: "$createdAt" }, total: { $sum: "$total" } };
            labels = Array.from({ length: 24 }, (_, i) => `${i}:00`);

        } else if (period === 'week') {
            const startOfWeek = getStartOfWeek(now);
            startOfWeek.setHours(0, 0, 0, 0);
            matchStage.createdAt = { $gte: startOfWeek, $lte: now };
            groupBy = { _id: { $dayOfWeek: "$createdAt" }, total: { $sum: "$total" } };
            // Mongo: 1=Sun, 2=Mon ... 7=Sat
            labels = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

        } else if (period === 'month') {
            const startOfMonth = getStartOfMonth(now);
            matchStage.createdAt = { $gte: startOfMonth, $lte: now };
            groupBy = { _id: { $dayOfMonth: "$createdAt" }, total: { $sum: "$total" } };
            const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
            labels = Array.from({ length: daysInMonth }, (_, i) => `${i + 1}`);

        } else { // year
            const startOfYear = getStartOfYear(now);
            matchStage.createdAt = { $gte: startOfYear, $lte: now };
            groupBy = { _id: { $month: "$createdAt" }, total: { $sum: "$total" } };
            labels = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'];
        }

        const result = await Order.aggregate([
            { $match: matchStage },
            { $group: groupBy },
            { $sort: sortBy }
        ]);

        
        let dataFn = [];
        if (period === 'day') {
            dataFn = new Array(24).fill(0);
            result.forEach(item => { if (item._id >= 0 && item._id < 24) dataFn[item._id] = item.total; });
        } else if (period === 'week') {
            dataFn = new Array(7).fill(0);
            // Mongo dayOfWeek: 1(Sun)..7(Sat) -> Index: 0..6
            result.forEach(item => {
                const idx = item._id - 1; // 1->0 (Sun), 7->6 (Sat)
                if (idx >= 0 && idx < 7) dataFn[idx] = item.total;
            });
        } else if (period === 'month') {
            const daysInMonth = labels.length;
            dataFn = new Array(daysInMonth).fill(0);
            result.forEach(item => {
                const idx = item._id - 1;
                if (idx >= 0 && idx < daysInMonth) dataFn[idx] = item.total;
            });
        } else {
            dataFn = new Array(12).fill(0);
            result.forEach(item => {
                const idx = item._id - 1;
                if (idx >= 0 && idx < 12) dataFn[idx] = item.total;
            });
        }

        res.status(200).json({
            success: true,
            data: {
                labels,
                datasets: [{
                    label: 'Doanh thu',
                    data: dataFn,
                    borderColor: '#6366f1',
                    backgroundColor: 'rgba(99, 102, 241, 0.1)',
                    fill: true,
                    tension: 0.4
                }]
            }
        });

    } catch (error) {
        console.error("Revenue Chart Error:", error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server lấy biểu đồ',
            error: error.message
        });
    }
};
