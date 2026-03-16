// FILE: routes/reviewRoutes.js
// ============================================
import express from 'express';
import {
    createReview,
    getProductReviews,
    getMyReviews,
    getReviewById,
    updateReview,
    deleteReview,
    updateReviewStatus,
    getAllReviews,
    checkCanReview
} from '../controller/reviewController.js';
import { authenticateToken, isAdmin } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Public routes
router.get('/product/:productId', getProductReviews);
router.get('/check/:productId/:orderId', authenticateToken, checkCanReview);

router.get('/', getAllReviews); 

// Protected routes (user)
router.post('/', authenticateToken, createReview);
router.get('/my-reviews', authenticateToken, getMyReviews);
router.get('/:id', authenticateToken, getReviewById); 
router.put('/:id', authenticateToken, updateReview);
router.delete('/:id', authenticateToken, isAdmin, deleteReview);
router.put('/:id/status', authenticateToken, isAdmin, updateReviewStatus);

export default router;

