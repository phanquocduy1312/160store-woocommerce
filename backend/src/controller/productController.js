import Product from "../model/Product.js";
import { cloudinary } from "../config/cloudinary.js";


const processFiles = (files, variants) => {
    console.log('Processing files:', files.length);
    console.log('File fieldnames:', files.map(f => f.fieldname));
    
    const processedVariants = [...variants];

    files.forEach(file => {
        console.log('Processing file:', file.fieldname);
        
        // Handle main variant image - match both old and new patterns
        const mainImageMatch = file.fieldname.match(/variant[-_]image[-_](\d+)/);
        if (mainImageMatch) {
            const index = parseInt(mainImageMatch[1]);
            console.log('Found main image for variant', index);
            if (processedVariants[index]) {
                processedVariants[index].image = {
                    url: file.path,
                    public_id: file.filename
                };
            }
        }

        // Handle gallery images - match both old and new patterns
        const galleryMatch = file.fieldname.match(/variant[-_]gallery[-_](\d+)/);
        if (galleryMatch) {
            const index = parseInt(galleryMatch[1]);
            console.log('Found gallery image for variant', index);
            if (processedVariants[index]) {
                if (!processedVariants[index].gallery) {
                    processedVariants[index].gallery = [];
                }
                // If there's existing gallery, append new images
                if (processedVariants[index].existingGallery && Array.isArray(processedVariants[index].existingGallery)) {
                    processedVariants[index].gallery = [...processedVariants[index].existingGallery];
                }
                processedVariants[index].gallery.push({
                    url: file.path,
                    public_id: file.filename
                });
            }
        }
    });

    // Clean up temporary fields
    processedVariants.forEach(v => {
        delete v.existingImageUrl;
        delete v.existingGallery;
        delete v.hasNewImage;
        delete v.hasNewGallery;
        delete v.galleryCount;
    });

    console.log('Processed variants:', processedVariants.length);
    return processedVariants;
};

export const createProduct = async (req, res) => {
    try {
        let {
            name, description, price, salePrice,
            category, badges, variants
        } = req.body;
        
        // Parse badges if it's a string
        if (typeof badges === 'string') {
            try {
                badges = JSON.parse(badges);
            } catch (e) {
                badges = [];
            }
        }
        
        console.log("Create Product Payload:", { name, price, badges, variants });

        if (typeof variants === 'string') {
            try {
                variants = JSON.parse(variants);
            } catch (e) {
                return res.status(400).json({ success: false, message: "Invalid variants JSON" });
            }
        }

        if (salePrice && Number(salePrice) > Number(price)) {
            return res.status(400).json({
                success: false,
                message: 'Giá khuyến mãi không được lớn hơn giá gốc'
            });
        }

        // Validate badge - only Vietnamese
        if (badges && badges.length > 0) {
            const validBadges = ['Hàng mới', 'Sale', 'Airflex'];
            const badgeArray = Array.isArray(badges) ? badges : [badges];
            const invalidBadges = badgeArray.filter(b => !validBadges.includes(b));
            if (invalidBadges.length > 0) {
                console.log('Invalid badges:', invalidBadges);
                return res.status(400).json({
                    success: false,
                    message: `Badge không hợp lệ: ${invalidBadges.join(', ')}. Chỉ chấp nhận: Hàng mới, Sale, Airflex`
                });
            }
        }

        let imageSizeGuide = null;
        const sizeGuideFile = req.files?.find(f => f.fieldname === 'imageSizeGuide');
        if (sizeGuideFile) {
            imageSizeGuide = {
                url: sizeGuideFile.path,
                public_id: sizeGuideFile.filename
            };
        }
        if (req.files && variants) {
            variants = processFiles(req.files, variants);
        }

        const newProduct = new Product({
            name,
            description,
            price: Number(price),
            salePrice: Number(salePrice || 0),
            category,
            badge: badges ? (Array.isArray(badges) ? badges : [badges]) : [],
            variants,
            imageSizeGuide: imageSizeGuide || { url: '', public_id: '' } 
        });

        const savedProduct = await newProduct.save();

        res.status(201).json({
            success: true,
            message: 'Tạo sản phẩm thành công',
            data: savedProduct
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'Tên sản phẩm đã tồn tại'
            });
        }
        console.error("Create Product Error:", error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server khi tạo sản phẩm',
            error: error.message
        });
    }
};

export const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        
        console.log('Update request received');
        console.log('Content-Type:', req.headers['content-type']);
        console.log('Has files:', req.files ? req.files.length : 0);
        console.log('Body keys:', Object.keys(req.body || {}));
        console.log('Body:', req.body);
        
        // Check if req.body exists
        if (!req.body || Object.keys(req.body).length === 0) {
            console.error('req.body is empty or undefined');
            return res.status(400).json({ 
                success: false, 
                message: 'Request body is empty. Make sure Content-Type is set correctly.' 
            });
        }
        
        let {
            name, description, price, salePrice,
            category, badge, badges, variants
        } = req.body;

        // Handle both 'badge' and 'badges' field names
        const badgeData = badges || badge;
    
        if (typeof variants === 'string') {
            try {
                variants = JSON.parse(variants);
            } catch (e) {
                return res.status(400).json({ success: false, message: "Invalid variants JSON" });
            }
        }
        
        if (typeof badgeData === 'string') {
            try {
                badge = JSON.parse(badgeData);
            } catch (e) {
                badge = badgeData;
            }
        } else {
            badge = badgeData;
        }

        const product = await Product.findById(id);
        if (!product) {
            return res.status(404).json({ success: false, message: "Không tìm thấy sản phẩm" });
        }

        // Validate badge - only Vietnamese
        if (badge) {
            const validBadges = ['Hàng mới', 'Sale', 'Airflex'];
            const badgeArray = Array.isArray(badge) ? badge : [badge];
            const invalidBadges = badgeArray.filter(b => !validBadges.includes(b));
            if (invalidBadges.length > 0) {
                return res.status(400).json({
                    success: false,
                    message: `Badge không hợp lệ: ${invalidBadges.join(', ')}. Chỉ chấp nhận: Hàng mới, Sale, Airflex`
                });
            }
        }

        if (name) product.name = name;
        if (description) product.description = description;
        if (price) product.price = Number(price);
        if (salePrice !== undefined) product.salePrice = Number(salePrice);
        if (category) product.category = category;
        if (badge) product.badge = Array.isArray(badge) ? badge : [badge];

        const sizeGuideFile = req.files?.find(f => f.fieldname === 'imageSizeGuide');
        if (sizeGuideFile) {

            if (product.imageSizeGuide?.public_id) {
                await cloudinary.uploader.destroy(product.imageSizeGuide.public_id).catch(e => console.log(e));
            }
            product.imageSizeGuide = {
                url: sizeGuideFile.path,
                public_id: sizeGuideFile.filename
            };
        }

        if (variants) {

            const oldVariants = product.variants || [];

            const keptPublicIds = new Set();
            variants.forEach(v => {
                if (v.image?.public_id) keptPublicIds.add(v.image.public_id);
                if (v.gallery) {
                    v.gallery.forEach(g => {
                        if (g.public_id) keptPublicIds.add(g.public_id);
                    });
                }
            });

            for (const oldVar of oldVariants) {
                if (oldVar.image?.public_id && !keptPublicIds.has(oldVar.image.public_id)) {

                    await cloudinary.uploader.destroy(oldVar.image.public_id).catch(e => console.log("Cloudinary destroy error:", e));
                }

                if (oldVar.gallery) {
                    for (const oldImg of oldVar.gallery) {
                        if (oldImg.public_id && !keptPublicIds.has(oldImg.public_id)) {
                            await cloudinary.uploader.destroy(oldImg.public_id).catch(e => console.log("Cloudinary destroy error:", e));
                        }
                    }
                }
            }
            product.variants = processFiles(req.files || [], variants);
        }

        const updatedProduct = await product.save();

        res.status(200).json({
            success: true,
            message: 'Cập nhật sản phẩm thành công',
            data: updatedProduct
        });

    } catch (error) {
        console.error("Update Product Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ success: false, message: "Không tìm thấy sản phẩm" });
        }
        if (product.imageSizeGuide?.public_id) {
            await cloudinary.uploader.destroy(product.imageSizeGuide.public_id).catch(e => console.log(e));
        }
        if (product.variants) {
            for (const variant of product.variants) {
                if (variant.image?.public_id) {
                    await cloudinary.uploader.destroy(variant.image.public_id).catch(e => console.log(e));
                }
                if (variant.gallery) {
                    for (const img of variant.gallery) {
                        if (img.public_id) {
                            await cloudinary.uploader.destroy(img.public_id).catch(e => console.log(e));
                        }
                    }
                }
            }
        }

        await Product.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Xóa sản phẩm thành công'
        });

    } catch (error) {
        console.error("Delete Product Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id).populate('category');
        if (!product) {
            return res.status(404).json({ success: false, message: "Không tìm thấy sản phẩm" });
        }
        res.status(200).json({ success: true, data: product });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getAllProducts = async (req, res) => {
    try {
        const { page = 1, limit = 10, search, category, sort } = req.query;
        const skip = (page - 1) * limit;

        const query = {};
        if (search) {
            query.name = { $regex: search, $options: 'i' };
        }
        if (category) {
            const catIds = category.split(',');
            if (catIds.length > 1) {
                query.category = { $in: catIds };
            } else {
                query.category = category;
            }
        }
        let sortOption = { createdAt: -1 };
        if (sort) {
            switch (sort) {
                case 'price-asc': sortOption = { price: 1 }; break;
                case 'price-desc': sortOption = { price: -1 }; break;
                case 'name-asc': sortOption = { name: 1 }; break;
                case 'name-desc': sortOption = { name: -1 }; break;
                case 'oldest': sortOption = { createdAt: 1 }; break;
                case 'newest': sortOption = { createdAt: -1 }; break;
            }
        }

        const count = await Product.countDocuments(query);
        const products = await Product.find(query)
            .populate('category', 'name')
            .sort(sortOption)
            .limit(Number(limit))
            .skip(skip);

        // Calculate stats for all products (not just current page)
        const allProducts = await Product.find(query);
        const stats = {
            total: count,
            active: allProducts.filter(p => p.isActive !== false).length,
            lowStock: allProducts.filter(p => {
                const totalStock = p.variants?.reduce((acc, v) => {
                    return acc + (v.sizes?.reduce((sum, s) => sum + (s.stock || 0), 0) || 0);
                }, 0) || 0;
                return totalStock < 10 && totalStock > 0;
            }).length,
            bestSellers: allProducts.filter(p => (p.sold || 0) > 50).length
        };

        res.status(200).json({
            success: true,
            count,
            totalPages: Math.ceil(count / limit),
            currentPage: Number(page),
            stats,
            data: products
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};