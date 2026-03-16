// FILE: routes/voucherRoutes.js
// ============================================
import express from 'express';
import {
    createVoucher,
    getAllVoucher,
    getVoucherByCode,
    updateVoucher,
    deleteVoucher
} from '../controller/voucherController.js';
import { authenticateToken, isAdmin } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Public routes
router.get('/', getAllVoucher); // Allow public access to get all vouchers
router.get('/code/:code', getVoucherByCode);


// Admin routes
router.post('/', createVoucher);
router.put('/:id', updateVoucher);
router.delete('/:id', deleteVoucher);

export default router;
