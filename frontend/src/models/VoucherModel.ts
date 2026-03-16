import { API_BASE_URL } from "../config.js";

export interface Voucher {
    id: string | number;
    name: string;
    code: string;
    discountValue: number;
    discountType: 'percent' | 'amount';
    minPrice?: number;
    maxPrice?: number;
    image?: string;
}

export class VoucherModel {
    private vouchers: Voucher[] = [];

    async initialize(): Promise<void> {
        try {
            const response = await fetch(`${API_BASE_URL}/api/voucher`);
            const result = await response.json();

            if (result.success && Array.isArray(result.data)) {
                this.vouchers = result.data.map((item: any) => this.mapVoucher(item));
            }
        } catch (error) {
            console.error("Failed to fetch vouchers:", error);
        }
    }

    private mapVoucher(item: any): Voucher {
        return {
            id: item._id,
            name: item.name,
            code: item.code,
            discountValue: item.discountValue,
            discountType: item.discountType,
            minPrice: item.minPrice,
            maxPrice: item.maxPrice,
            image: item.image?.url || 'https://placehold.co/200x100'
        };
    }

    getVouchers(): Voucher[] {
        if (this.vouchers.length === 0) return this.getFallbackVouchers();
        return this.vouchers;
    }

    private getFallbackVouchers(): Voucher[] {
        // Return hardcoded vouchers matching current HomeView
        return [
            {
                id: 1,
                name: "Voucher 10%",
                code: "VOUCHER10",
                discountValue: 10,
                discountType: 'percent',
                image: "https://res.cloudinary.com/dhpjqsng9/image/upload/v1768702800/03_-_voucher_vali_mia_bm6gjo.png"
            },
            {
                id: 2,
                name: "Freeship",
                code: "FREESHIP",
                discountValue: 0,
                discountType: 'amount', // Simplified
                image: "https://res.cloudinary.com/dhpjqsng9/image/upload/v1768702799/03_-_voucher_80k_u6tup4.png"
            }
        ];
    }
}
