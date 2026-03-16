import express from 'express';
import { createCategory, getAllCategoryTree, getCategoryById, updateCategory, deleteCategory } from '../controller/categoryController.js';
import { authenticateToken, isAdmin } from '../middlewares/authMiddleware.js';
import { upload } from '../config/cloudinary.js';

const router = express.Router();

// Public routes
router.get('/', getAllCategoryTree);
router.get('/:id', getCategoryById);

// Admin routes (Authentication removed as requested)
router.post('/', upload.single('image'), createCategory);
router.put('/:id', upload.single('image'), updateCategory);
router.delete('/:id', deleteCategory);

export default router;
