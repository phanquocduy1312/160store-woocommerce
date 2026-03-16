import express from 'express';
import { upload } from '../config/cloudinary.js';

const router = express.Router();

// Upload single image
router.post('/', upload.single('image'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Không có file được upload'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Upload ảnh thành công',
            data: {
                url: req.file.path,
                public_id: req.file.filename
            }
        });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi upload ảnh',
            error: error.message
        });
    }
});

export default router;
