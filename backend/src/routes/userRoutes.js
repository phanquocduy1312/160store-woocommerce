// ============================================
// FILE: routes/userRoutes.js
// ============================================
import express from 'express';
import {
    register,
    login,
    getProfile,
    updateProfile,
    uploadAvatar,
    changePassword,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    getAllUsers,
    getUserById,
    updateUserRole,
    updateUserStatus,
    deleteUser
} from '../controller/userController.js';
import { authenticateToken, isAdmin } from '../middlewares/authMiddleware.js';
import { upload } from '../config/cloudinary.js';

const router = express.Router();

// Public routes
router.post('/register', register);
router.post('/login', login);

router.get('/profile', authenticateToken, getProfile);
router.put('/profile', authenticateToken, updateProfile);
router.post('/upload-avatar', authenticateToken, upload.single('avatar'), uploadAvatar);
router.put('/change-password', authenticateToken, changePassword);

// Address routes
router.post('/address', authenticateToken, addAddress);
router.put('/address/:addressId', authenticateToken, updateAddress);
router.delete('/address/:addressId', authenticateToken, deleteAddress);
router.put('/address/:addressId/default', authenticateToken, setDefaultAddress);

router.get('/', getAllUsers);
router.get('/:id', getUserById);
router.put('/:id/role', updateUserRole);
router.put('/:id/status', updateUserStatus);
router.delete('/:id', deleteUser);

export default router;

