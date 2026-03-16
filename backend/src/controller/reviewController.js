import Review from '../model/review.js';
import Order from '../model/Order.js';
import Product from '../model/Product.js';
import User from '../model/User.js';
import { createNotification } from './notificationController.js';

// Create review
export const createReview = async (req, res) => {
    try {
        const { product, rating, comment } = req.body;
        let { order } = req.body;

        // Validation
        if (!product || !rating || !comment) {
            return res.status(400).json({
                success: false,
                message: 'Vui lòng cung cấp đầy đủ thông tin'
            });
        }

        // Check if user is logged in
        if (!req.userId) {
            return res.status(401).json({
                success: false,
                message: 'Bạn cần đăng nhập để đánh giá sản phẩm'
            });
        }

        console.log('User from token:', req.userId);
        console.log('User from localStorage should match this');

        if (!order) {
            console.log('Looking for delivered order for user:', req.userId, 'product:', product);
            
            const deliveredOrders = await Order.find({
                user: req.userId,
                orderStatus: 'delivered'
            }).sort({ updatedAt: -1 });

            console.log('Found', deliveredOrders.length, 'delivered orders for user');

            // Manually check if any order contains the product
            let foundOrder = null;
            for (const ord of deliveredOrders) {
                console.log('Checking order:', ord._id, 'with', ord.items.length, 'items');
                
                const hasProduct = ord.items.some(item => {
                    const itemProductId = item.product.toString();
                    const searchProductId = product.toString();
                    console.log('  Comparing:', itemProductId, '===', searchProductId, '?', itemProductId === searchProductId);
                    return itemProductId === searchProductId;
                });
                
                if (hasProduct) {
                    foundOrder = ord;
                    console.log('✓ Found order with product:', ord._id);
                    break;
                }
            }

            if (!foundOrder) {
                console.log('No delivered order found with this product. Checking all orders...');
                
                // Check if user has any order with this product (any status)
                const allOrders = await Order.find({ user: req.userId }).sort({ updatedAt: -1 });
                console.log('Total orders for user:', allOrders.length);
                
                for (const ord of allOrders) {
                    const hasProduct = ord.items.some(item => 
                        item.product.toString() === product.toString()
                    );
                    
                    if (hasProduct) {
                        console.log('Found order with product but status is:', ord.orderStatus);
                        return res.status(400).json({
                            success: false,
                            message: `Đơn hàng chứa sản phẩm này đang ở trạng thái "${ord.orderStatus}". Chỉ có thể đánh giá sau khi đơn hàng đã được giao (delivered).`
                        });
                    }
                }

                console.log('No order found with this product at all');
                // User never bought this product with logged in account
                return res.status(400).json({
                    success: false,
                    message: 'Bạn chưa mua sản phẩm này với tài khoản đã đăng nhập. Vui lòng đăng nhập trước khi đặt hàng để có thể đánh giá.'
                });
            }

            order = foundOrder._id;
            console.log('Using order:', order);
        }

      
        const orderData = await Order.findById(order);

        if (!orderData) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy đơn hàng'
            });
        }

        // Check if order has user (not guest order)
        if (!orderData.user) {
            return res.status(400).json({
                success: false,
                message: 'Đơn hàng này được đặt bởi khách vãng lai. Vui lòng đăng nhập khi đặt hàng để có thể đánh giá.'
            });
        }

        if (orderData.user.toString() !== req.userId) {
            return res.status(403).json({
                success: false,
                message: 'Bạn không có quyền đánh giá đơn hàng này'
            });
        }


        if (orderData.orderStatus !== 'delivered') {
            return res.status(400).json({
                success: false,
                message: 'Chỉ có thể đánh giá sau khi đơn hàng đã được giao'
            });
        }

        const productInOrder = orderData.items.find(
            item => item.product.toString() === product
        );

        if (!productInOrder) {
            return res.status(400).json({
                success: false,
                message: 'Sản phẩm không có trong đơn hàng này'
            });
        }

        const newReview = new Review({
            product,
            user: req.userId,
            order,
            rating,
            comment
        });

        const savedReview = await newReview.save();

      
        try {
        
            const productInfo = await Product.findById(product);
            await createNotification({
                type: 'review',
                title: 'Đánh giá mới',
                message: `Sản phẩm "${productInfo ? productInfo.name : '...'}" vừa nhận được đánh giá ${rating} sao.`,
                referenceId: savedReview._id,
                referenceModel: 'Review'
            });
        } catch (notifError) {
            console.error('Notification Error:', notifError);
        }

        res.status(201).json({
            success: true,
            message: 'Đánh giá thành công',
            data: savedReview
        });

    } catch (error) {

        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'Bạn đã đánh giá sản phẩm này trong đơn hàng này rồi'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Lỗi server khi tạo đánh giá',
            error: error.message
        });
    }
};


export const getProductReviews = async (req, res) => {
    try {
        const { productId } = req.params;
        const { page = 1, limit = 10, rating } = req.query;

        const query = {
            product: productId,
            status: 'active'
        };

        // Filter by rating nếu có
        if (rating) {
            query.rating = parseInt(rating);
        }

        const reviews = await Review.find(query)
            .populate('user', 'name avatar')
            .populate('order', 'orderNumber')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const count = await Review.countDocuments(query);

        const ratingStats = await Review.aggregate([
            {
                $match: {
                    product: productId,
                    status: 'active'
                }
            },
            {
                $group: {
                    _id: null,
                    averageRating: { $avg: '$rating' },
                    totalReviews: { $sum: 1 },
                    rating5: {
                        $sum: { $cond: [{ $eq: ['$rating', 5] }, 1, 0] }
                    },
                    rating4: {
                        $sum: { $cond: [{ $eq: ['$rating', 4] }, 1, 0] }
                    },
                    rating3: {
                        $sum: { $cond: [{ $eq: ['$rating', 3] }, 1, 0] }
                    },
                    rating2: {
                        $sum: { $cond: [{ $eq: ['$rating', 2] }, 1, 0] }
                    },
                    rating1: {
                        $sum: { $cond: [{ $eq: ['$rating', 1] }, 1, 0] }
                    }
                }
            }
        ]);

        const stats = ratingStats.length > 0 ? {
            averageRating: Math.round(ratingStats[0].averageRating * 10) / 10,
            totalReviews: ratingStats[0].totalReviews,
            ratingDistribution: {
                5: ratingStats[0].rating5,
                4: ratingStats[0].rating4,
                3: ratingStats[0].rating3,
                2: ratingStats[0].rating2,
                1: ratingStats[0].rating1
            }
        } : {
            averageRating: 0,
            totalReviews: 0,
            ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
        };

        res.status(200).json({
            success: true,
            count,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
            stats,
            data: reviews
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Lỗi server',
            error: error.message
        });
    }
};

// Get my reviews
export const getMyReviews = async (req, res) => {
    try {
        const reviews = await Review.find({ user: req.userId })
            .populate('product', 'name variants.image')
            .populate('order', 'orderNumber')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: reviews.length,
            data: reviews
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Lỗi server',
            error: error.message
        });
    }
};

export const getReviewById = async (req, res) => {
    try {
        const review = await Review.findById(req.params.id)
            .populate('user', 'name avatar')
            .populate('product', 'name')
            .populate('order', 'orderNumber');

        if (!review) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy đánh giá'
            });
        }

        res.status(200).json({
            success: true,
            data: review
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Lỗi server',
            error: error.message
        });
    }
};

export const updateReview = async (req, res) => {
    try {
        const { rating, comment } = req.body;

        const review = await Review.findById(req.params.id);

        if (!review) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy đánh giá'
            });
        }

        if (review.user.toString() !== req.userId) {
            return res.status(403).json({
                success: false,
                message: 'Bạn không có quyền cập nhật đánh giá này'
            });
        }

        review.rating = rating;
        if (comment) review.comment = comment;
        await review.save();

        res.status(200).json({
            success: true,
            message: 'Cập nhật đánh giá thành công',
            data: review
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Lỗi server',
            error: error.message
        });
    }
};

export const deleteReview = async (req, res) => {
    try {
        const review = await Review.findById(req.params.id);

        if (!review) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy đánh giá'
            });
        }

        // Kiểm tra quyền (user sở hữu hoặc admin)
        if (review.user.toString() !== req.userId && req.userRole !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Bạn không có quyền xóa đánh giá này'
            });
        }

        await Review.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Xóa đánh giá thành công'
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Lỗi server',
            error: error.message
        });
    }
};

// Update review status (Admin only)
export const updateReviewStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!['active', 'hidden'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Trạng thái không hợp lệ'
            });
        }

        const review = await Review.findById(req.params.id);

        if (!review) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy đánh giá'
            });
        }

        review.status = status;
        await review.save();

        res.status(200).json({
            success: true,
            message: 'Cập nhật trạng thái đánh giá thành công',
            data: review
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Lỗi server',
            error: error.message
        });
    }
};

export const getAllReviews = async (req, res) => {
    try {
        const { page = 1, limit = 20, status, rating } = req.query;

        const query = {};
        if (status) {
            query.status = status;
        }
        if (rating) {
            query.rating = parseInt(rating);
        }

        const reviews = await Review.find(query)
            .populate('user', 'name email')
            .populate('product', 'name')
            .populate('order', 'orderNumber')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const count = await Review.countDocuments(query);

        res.status(200).json({
            success: true,
            count,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
            data: reviews
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Lỗi server',
            error: error.message
        });
    }
};

export const checkCanReview = async (req, res) => {
    try {
        const { productId, orderId } = req.params;

        // Check if user is logged in
        if (!req.userId) {
            return res.status(200).json({
                success: true,
                canReview: false,
                message: 'Bạn cần đăng nhập để đánh giá sản phẩm'
            });
        }

        const order = await Order.findById(orderId);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy đơn hàng'
            });
        }

        // Check if order has user (not guest order)
        if (!order.user) {
            return res.status(200).json({
                success: true,
                canReview: false,
                message: 'Đơn hàng này được đặt bởi khách vãng lai. Vui lòng đăng nhập khi đặt hàng để có thể đánh giá.'
            });
        }

        if (order.user.toString() !== req.userId) {
            return res.status(403).json({
                success: false,
                canReview: false,
                message: 'Đơn hàng không thuộc về bạn'
            });
        }

    
        if (order.orderStatus !== 'delivered') {
            return res.status(200).json({
                success: true,
                canReview: false,
                message: 'Đơn hàng chưa được giao'
            });
        }

        const productInOrder = order.items.find(
            item => item.product.toString() === productId
        );

        if (!productInOrder) {
            return res.status(200).json({
                success: true,
                canReview: false,
                message: 'Sản phẩm không có trong đơn hàng'
            });
        }

        const existingReview = await Review.findOne({
            product: productId,
            user: req.userId,
            order: orderId
        });

        if (existingReview) {
            return res.status(200).json({
                success: true,
                canReview: false,
                message: 'Bạn đã đánh giá sản phẩm này rồi',
                reviewId: existingReview._id
            });
        }

        res.status(200).json({
            success: true,
            canReview: true,
            message: 'Bạn có thể đánh giá sản phẩm này'
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Lỗi server',
            error: error.message
        });
    }
};