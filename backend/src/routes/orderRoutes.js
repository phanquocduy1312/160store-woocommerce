// FILE: routes/orderRoutes.js
// ============================================
import express from 'express';
import {
    createOrder,
    getMyOrders,
    getOrderById,
    getAllOrders,
    updateOrderStatus,
    cancelOrder,
    getOrderStatistics,
    getDashboardStats,
    lookupOrderByNumber,
    getRevenueChartData
} from '../controller/orderController.js';
import { authenticateToken, isAdmin } from '../middlewares/authMiddleware.js';

const router = express.Router();

// User routes
// Public/Specific routes MUST come before /:id
router.post('/', createOrder);
router.get('/dashboard-stats', getDashboardStats);
router.get('/revenue-chart', getRevenueChartData);
router.get('/statistics', getOrderStatistics);
router.get('/lookup/:orderNumber', lookupOrderByNumber);

// User routes (with params)
router.get('/my-orders', authenticateToken, getMyOrders);
router.put('/:id/cancel', authenticateToken, cancelOrder);
router.put('/:id/status', updateOrderStatus); // Admin update status
router.get('/:id', authenticateToken, getOrderById); // Catch-all for ID needs to be last

// Admin routes (List)
router.get('/', getAllOrders);

export default router;
