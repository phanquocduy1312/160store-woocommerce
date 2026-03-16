import Voucher from "../model/Voucher.js";
export const createVoucher = async (req, res) => {
    try {
        const { name, code, discountValue, discountType, minPrice, maxPrice, maxDiscount, image } = req.body
        const existVoucher = await Voucher.findOne({ name })
        if (existVoucher) {
            res.status(400).json({
                success: false,
                message: 'Voucher này đã tồn tại'

            })
        }
        const newVoucher = new Voucher({
            name, 
            code, 
            discountValue, 
            discountType, 
            minPrice, 
            maxDiscount: maxDiscount || maxPrice || 0, // Support both old and new field
            image
        })
        const savedVoucher = await newVoucher.save()
        res.status(201).json({
            success: true,
            message: 'Tạo Voucher thành công',
            data: savedVoucher
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }

}
export const getAllVoucher = async (req, res) => {
    try {
        const vouchers = await Voucher.find().select('-__v').sort({ discountValue: 1 }).lean()
        return res.status(200).json({
            success: true,
            data: vouchers
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

export const getVoucherByCode = async (req, res) => {
    try {
        const { code } = req.params;
        const voucher = await Voucher.findOne({ code: { $regex: new RegExp(`^${code}$`, 'i') } });

        if (!voucher) {
            return res.status(404).json({ success: false, message: 'Mã voucher không tồn tại' });
        }

        res.status(200).json({ success: true, data: voucher });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
}

export const updateVoucher = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, code, discountValue, discountType, minPrice, maxDiscount, image } = req.body;

        const voucher = await Voucher.findById(id);
        if (!voucher) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy voucher' });
        }

        // Check if code is being changed and already exists
        if (code && code !== voucher.code) {
            const existingVoucher = await Voucher.findOne({ code: code.toUpperCase() });
            if (existingVoucher) {
                return res.status(400).json({ success: false, message: 'Mã voucher đã tồn tại' });
            }
        }

        // Update fields
        if (name) voucher.name = name;
        if (code) voucher.code = code.toUpperCase();
        if (discountValue !== undefined) voucher.discountValue = discountValue;
        if (discountType) voucher.discountType = discountType;
        if (minPrice !== undefined) voucher.minPrice = minPrice;
        if (maxDiscount !== undefined) voucher.maxDiscount = maxDiscount;
        if (image) voucher.image = image;

        const updatedVoucher = await voucher.save();

        res.status(200).json({
            success: true,
            message: 'Cập nhật voucher thành công',
            data: updatedVoucher
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
}

export const deleteVoucher = async (req, res) => {
    try {
        const { id } = req.params;

        const voucher = await Voucher.findById(id);
        if (!voucher) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy voucher' });
        }

        await voucher.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Xóa voucher thành công'
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
}