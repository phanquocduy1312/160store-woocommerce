import Category from '../model/Category.js';
import slugify from 'slugify';
import { cloudinary } from '../config/cloudinary.js';

// Create new category
export const createCategory = async (req, res) => {
    try {
        const { name, parentId } = req.body;
        const slug = req.body.slug || slugify(name, { lower: true, locale: 'vi' });

        const categoryExists = await Category.findOne({ name });
        if (categoryExists) {
            return res.status(400).json({
                success: false,
                message: 'Danh mục này đã tồn tại'
            });
        }

        let image = { url: '', public_id: '' };
        if (req.file) {
            image = {
                url: req.file.path,
                public_id: req.file.filename
            };
        }

        let finalParentId = null;
        if (parentId && parentId !== 'null' && parentId !== 'undefined' && parentId !== '') {
            finalParentId = parentId;
        }

        const newCategory = new Category({
            name,
            slug,
            parentId: finalParentId,
            image
        });

        const savedCategory = await newCategory.save();

        res.status(201).json({
            success: true,
            message: 'Tạo danh mục thành công',
            data: savedCategory
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'Tên danh mục hoặc đường dẫn (slug) đã bị trùng'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Lỗi server khi tạo danh mục',
            error: error.message
        });
    }
};





export const getCategoryById = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy danh mục' });
        }
        res.status(200).json({ success: true, data: category });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Lỗi server', error: error.message });
    }
};


export const updateCategory = async (req, res) => {
    try {
        const { name, parentId } = req.body;
        const category = await Category.findById(req.params.id);

        if (!category) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy danh mục' });
        }

        if (name) {
            category.name = name;
            category.slug = slugify(name, { lower: true, locale: 'vi' });
        }
        if (parentId !== undefined) {
            
            category.parentId = (parentId === 'null' || parentId === '') ? null : parentId;
        }

        if (req.file) {
          
            if (category.image && category.image.public_id) {
                await cloudinary.uploader.destroy(category.image.public_id);
            }
            category.image = {
                url: req.file.path,
                public_id: req.file.filename
            };
        }

        const updatedCategory = await category.save();

        res.status(200).json({
            success: true,
            message: 'Cập nhật danh mục thành công',
            data: updatedCategory
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'Tên danh mục hoặc đường dẫn (slug) đã bị trùng'
            });
        }
        res.status(500).json({ success: false, message: 'Lỗi server', error: error.message });
    }
};


export const deleteCategory = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);

        if (!category) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy danh mục' });
        }

        const children = await Category.countDocuments({ parentId: category._id });
        if (children > 0) {
            return res.status(400).json({ success: false, message: 'Không thể xóa danh mục này vì có danh mục con.' });
        }

        if (category.image && category.image.public_id) {
            await cloudinary.uploader.destroy(category.image.public_id);
        }

        await category.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Xóa danh mục thành công'
        });

    } catch (error) {
        res.status(500).json({ success: false, message: 'Lỗi server', error: error.message });
    }
};
export const getAllCategoryTree = async (req, res) => {
    try {
        const { search, page = 1, limit = 10 } = req.query;
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);

        let query = {};
        if (search) {
            query.name = { $regex: search, $options: 'i' };
        }

        // Nếu limit rất lớn (>100), coi như lấy tất cả không phân trang
        if (limitNum > 100) {
            const allDocs = await Category.find(query).select('-__v').sort({ createdAt: -1 }).lean();

            const categoryMap = new Map();
            const roots = [];

            allDocs.forEach(doc => {
                doc.children = [];
                categoryMap.set(String(doc._id), doc);
            });

            allDocs.forEach(doc => {
                if (doc.parentId && categoryMap.has(String(doc.parentId))) {
                    const parent = categoryMap.get(String(doc.parentId));
                    parent.children.push(doc);
                } else {
                    roots.push(doc);
                }
            });

            return res.status(200).json({
                success: true,
                data: roots,
                count: roots.length,
                totalPages: 1,
                currentPage: 1
            });
        }

        // Phân trang: Chỉ lấy root categories (parentId = null)
        const rootQuery = { ...query, parentId: null };
        
        const total = await Category.countDocuments(rootQuery);
        const totalPages = Math.ceil(total / limitNum);

        // Lấy root categories với pagination
        const rootCategories = await Category.find(rootQuery)
            .select('-__v')
            .sort({ createdAt: -1 })
            .limit(limitNum)
            .skip((pageNum - 1) * limitNum)
            .lean();

        // Lấy tất cả children của các root categories này
        const rootIds = rootCategories.map(c => c._id);
        const allChildren = await Category.find({ parentId: { $in: rootIds } })
            .select('-__v')
            .sort({ createdAt: -1 })
            .lean();

        // Build tree structure
        const categoryMap = new Map();
        
        // Add all categories to map
        [...rootCategories, ...allChildren].forEach(doc => {
            doc.children = [];
            categoryMap.set(String(doc._id), doc);
        });

        // Build children relationships
        allChildren.forEach(doc => {
            if (doc.parentId && categoryMap.has(String(doc.parentId))) {
                const parent = categoryMap.get(String(doc.parentId));
                parent.children.push(doc);
            }
        });

        res.status(200).json({
            success: true,
            data: rootCategories,
            count: total,
            totalPages: totalPages,
            currentPage: pageNum
        });

    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};